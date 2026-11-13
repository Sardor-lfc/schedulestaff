 
const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const NotificationModel = require('../models/notification');
const { invalidateShifts } = require('./scheduleCache');

const PUBLISHED_ONLY = { publishedAt: { $ne: null } };

// the parts of a shift an employee is told about. notes and priority are left
// out on purpose, changing those shouldn't set off a notification.
const TOLD_ABOUT = {
  date: 'date',
  time: 'start time',
  timeEnd: 'end time',
  title: 'who is on it',
  company: 'location',
  position: 'role',
  locationName: 'site'
};

const FIELDS = Object.keys(TOLD_ABOUT);

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function snapshotOf(shift) {
  const snapshot = {};
  for (const field of FIELDS) {
    snapshot[field] = String(shift[field] ?? '');
  }
  return snapshot;
}

function changedFields(shift) {
  if (!shift.publishedAt || !shift.publishedVersion) return [];

  const now = snapshotOf(shift);
  return FIELDS.filter((field) => String(shift.publishedVersion[field] ?? '') !== now[field]);
}

function publishState(shift) {
  if (!shift.publishedAt) return 'draft';
  return changedFields(shift).length > 0 ? 'edited' : 'published';
}

function withPublishState(shift) {
  return {
    ...shift,
    publishState: publishState(shift),
    pendingChanges: changedFields(shift).map((field) => TOLD_ABOUT[field])
  };
}

function markPublished(shift) {
  shift.publishedAt = shift.publishedAt || new Date();
  shift.publishedVersion = snapshotOf(shift);
  return shift;
}

function prettyDate(date) {
  const [year, month, day] = String(date).split('-').map(Number);
  if (!year || !month || !day) return String(date);

  const weekday = DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday} ${day} ${MONTHS[month - 1]}`;
}

function describeShift(shift) {
  const where = shift.company ? ` at ${shift.company}` : '';
  return `${prettyDate(shift.date)}, ${shift.time} to ${shift.timeEnd}${where}`;
}

function describeChange(shift) {
  const fields = changedFields(shift);
  if (fields.length === 0) return null;

  const before = shift.publishedVersion;

  if (fields.includes('title')) {
    return `${describeShift(shift)} is now ${shift.title}, it was ${before.title}`;
  }
  if (fields.includes('date')) {
    return `${prettyDate(before.date)} has moved to ${describeShift(shift)}`;
  }
  if (fields.includes('time') || fields.includes('timeEnd')) {
    return `${prettyDate(shift.date)} is now ${shift.time} to ${shift.timeEnd}, it was ${before.time} to ${before.timeEnd}`;
  }
  if (fields.includes('company')) {
    return `${describeShift(shift)}, moved from ${before.company}`;
  }
  if (fields.includes('locationName')) {
    return `${describeShift(shift)} is now at ${shift.locationName || 'the main site'}, it was ${before.locationName || 'the main site'}`;
  }
  return `${describeShift(shift)}, now a ${shift.position} shift`;
}

function buildNotice(person) {
  const lines = [];

  if (person.added.length > 0) {
    lines.push(person.added.length === 1 ? 'New shift:' : `${person.added.length} new shifts:`);
    for (const shift of person.added) lines.push(describeShift(shift));
  }

  if (person.changed.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push(person.changed.length === 1 ? 'One change:' : `${person.changed.length} changes:`);
    for (const shift of person.changed) lines.push(describeChange(shift));
  }

  if (person.dropped.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push('No longer yours:');
    for (const shift of person.dropped) {
      const before = shift.publishedVersion;
      lines.push(`${prettyDate(before.date)}, ${before.time} to ${before.timeEnd} is now ${shift.title}`);
    }
  }

  return lines.join('\n');
}

// one bucket per employee. a shift handed to someone else counts twice: the
// person losing it needs telling as much as the person picking it up.
function groupByPerson(added, changed) {
  const people = new Map();

  function bucketFor(name) {
    if (!people.has(name)) people.set(name, { added: [], changed: [], dropped: [] });
    return people.get(name);
  }

  for (const shift of added) {
    if (shift.isOpen || !shift.title) continue;
    bucketFor(shift.title).added.push(shift);
  }

  for (const shift of changed) {
    if (shift.isOpen || !shift.title) continue;

    const before = shift.publishedVersion.title;

    if (before && before !== shift.title) {
      bucketFor(before).dropped.push(shift);
      bucketFor(shift.title).added.push(shift);
    } else {
      bucketFor(shift.title).changed.push(shift);
    }
  }

  return people;
}

// employees are records, not logins. only the ones who accepted an invite have
// somewhere for a notification to land.
async function loginsByName(userId, names) {
  if (names.length === 0) return new Map();

  const employees = await EmployeeModel.find({
    userId,
    name: { $in: names },
    linkedUserId: { $ne: null }
  }).select('name linkedUserId').lean();

  return new Map(employees.map((employee) => [employee.name, employee.linkedUserId]));
}

async function publishRange(userId, { from, to, actorName }) {
  const shifts = await ShiftModel.find({
    userId,
    date: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' }
  }).sort({ date: 1, time: 1 });

  const added = shifts.filter((shift) => publishState(shift) === 'draft');
  const changed = shifts.filter((shift) => publishState(shift) === 'edited');

  if (added.length === 0 && changed.length === 0) {
    return { published: 0, added: 0, changed: 0, notified: 0, unreachable: [] };
  }

  const people = groupByPerson(added, changed);
  const logins = await loginsByName(userId, [...people.keys()]);

  const notices = [];
  const unreachable = [];

  for (const [name, person] of people) {
    const login = logins.get(name);

    if (!login) {
      unreachable.push(name);
      continue;
    }

    const onlyNewShifts = person.changed.length === 0 && person.dropped.length === 0;

    notices.push({
      userId: login,
      type: 'schedule_published',
      title: onlyNewShifts ? 'Your schedule is up' : 'Your schedule has changed',
      message: `${actorName} published ${prettyDate(from)} to ${prettyDate(to)}.\n\n${buildNotice(person)}`,
      relatedType: 'schedule'
    });
  }

  if (notices.length > 0) await NotificationModel.insertMany(notices);

  const now = new Date();

  await ShiftModel.bulkWrite([...added, ...changed].map((shift) => ({
    updateOne: {
      filter: { _id: shift._id, userId },
      update: { $set: { publishedAt: now, publishedVersion: snapshotOf(shift) } }
    }
  })));

  await invalidateShifts(userId);

  return {
    published: added.length + changed.length,
    added: added.length,
    changed: changed.length,
    notified: notices.length,
    unreachable
  };
}

// losing a shift you were counting on is urgent, so it doesn't wait for the
// next publish.
async function noticeShiftRemoved(shift, actorName) {
  if (!shift.publishedAt || shift.isOpen || !shift.title) return false;

  const logins = await loginsByName(shift.userId, [shift.title]);
  const login = logins.get(shift.title);
  if (!login) return false;

  await NotificationModel.create({
    userId: login,
    type: 'schedule_published',
    title: 'A shift was removed',
    message: `${actorName} removed your shift on ${describeShift(shift)}.`,
    relatedType: 'schedule'
  });

  return true;
}

module.exports = {
  PUBLISHED_ONLY,
  snapshotOf,
  changedFields,
  publishState,
  withPublishState,
  markPublished,
  describeShift,
  describeChange,
  buildNotice,
  publishRange,
  noticeShiftRemoved
};
