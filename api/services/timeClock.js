const TimeLogModel = require('../models/timeLog');
const ShiftModel = require('../models/shift');
const { isOnBreak } = require('./timeLogs');
const { invalidateTimeLogs, invalidateShifts } = require('./scheduleCache');
const { PUBLISHED_ONLY } = require('./schedulePublishing');
const { orgNow } = require('./orgClock');
const { assigneeFilter } = require('./shiftAssignee');
const { HttpError } = require('../utils/httpError');
const {
  MAX_CLOCK_OUT_DRIFT_METERS,
  distanceMeters,
  validateCoords,
  findJobSite,
  findJobSites,
  siteKey,
  buildPunch
} = require('./geofence');

function findOpenLog(ownerId, employeeName) {
  return TimeLogModel.findOne({ userId: ownerId, employeeName, clockOut: null });
}

function findLog(ownerId, logId, employeeName) {
  const filter = { _id: logId, userId: ownerId };
  if (employeeName) filter.employeeName = employeeName;
  return TimeLogModel.findOne(filter);
}

function findStartableShift(ownerId, shiftId, employee) {
  const filter = { _id: shiftId, userId: ownerId, ...PUBLISHED_ONLY };
  if (employee) Object.assign(filter, assigneeFilter(employee));
  return ShiftModel.findOne(filter);
}

async function shiftsForDay(ownerId, employee, date) {
  const shifts = await ShiftModel.find({
    userId: ownerId,
    ...assigneeFilter(employee),
    date,
    ...PUBLISHED_ONLY
  }).sort({ time: 1 });

  const sites = await findJobSites(ownerId, shifts);
  const rows = shifts.map((shift) => ({
    shift,
    jobSite: sites.get(siteKey(shift)) || null
  }));

  const employeeName = typeof employee === 'string' ? employee : employee.name;
  const openLog = await findOpenLog(ownerId, employeeName);

  return { date, shifts: rows, openLog };
}

function checkCoords(coords) {
  const error = validateCoords(coords);
  if (error) throw new HttpError(400, error);
}

async function clockIn(req, { ownerId, shift, employeeEmail, coords, messages }) {
  const open = await findOpenLog(ownerId, shift.title);
  if (open) throw new HttpError(409, messages.alreadyIn);

  const site = await findJobSite(ownerId, shift.company, shift.locationId);
  if (!site) throw new HttpError(400, messages.noSite);

  const distance = distanceMeters(coords, site);
  if (distance > site.radiusMeters) {
    const where = site.locationName ? `${site.companyName} (${site.locationName})` : site.companyName;
    throw new HttpError(403, `You are ${distance}m from ${where}. You have to be within ${site.radiusMeters}m of the job site to clock in.`);
  }

  const { date, time } = await orgNow(ownerId);
  const log = await TimeLogModel.create({
    userId: ownerId,
    employeeName: shift.title,
    employeeEmail: employeeEmail || '',
    date,
    clockIn: time,
    clockOut: null,
    shiftId: shift._id,
    jobSite: site,
    clockInLocation: buildPunch(req, coords, distance)
  });

  shift.status = 'in_progress';
  await shift.save();
  await invalidateTimeLogs(ownerId);
  await invalidateShifts(ownerId);

  return log;
}

async function startBreak(ownerId, log, paid) {
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.clockOut) throw new HttpError(409, 'This entry is already clocked out');
  if (isOnBreak(log)) throw new HttpError(409, 'Already on a break');

  const { time } = await orgNow(ownerId);
  log.breaks.push({ start: time, end: null, paid: paid === true });
  await log.save();
  await invalidateTimeLogs(ownerId);

  return log;
}

async function endBreak(ownerId, log) {
  if (!log) throw new HttpError(404, 'Time log not found');

  const open = log.breaks.find((b) => !b.end);
  if (!open) throw new HttpError(409, 'Not on a break');

  const { time } = await orgNow(ownerId);
  if (time === open.start) {
    throw new HttpError(400, 'That break has not run long enough to record');
  }

  open.end = time;
  await log.save();
  await invalidateTimeLogs(ownerId);

  return log;
}

async function clockOut(req, ownerId, log) {
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.clockOut) throw new HttpError(409, 'This entry is already clocked out');
  if (isOnBreak(log)) throw new HttpError(409, 'End the break before clocking out');

  let punch = null;
  if (log.jobSite && log.clockInLocation) {
    const { coords } = req.body;
    checkCoords(coords);

    const fromSite = distanceMeters(coords, log.jobSite);
    if (fromSite > log.jobSite.radiusMeters) {
      throw new HttpError(403, `You are ${fromSite}m from the job site. Clock out on site, within ${log.jobSite.radiusMeters}m.`);
    }

    const drift = distanceMeters(coords, log.clockInLocation);
    if (drift > MAX_CLOCK_OUT_DRIFT_METERS) {
      throw new HttpError(403, `You are ${drift}m from where you clocked in. Clock out from the same place you started.`);
    }

    punch = buildPunch(req, coords, fromSite);
  }

  log.clockOut = (await orgNow(ownerId)).time;
  log.clockOutLocation = punch;
  await log.save();

  if (log.shiftId) {
    await ShiftModel.updateOne({ _id: log.shiftId, userId: ownerId }, { status: 'completed' });
    await invalidateShifts(ownerId);
  }

  await invalidateTimeLogs(ownerId);
  return log;
}

module.exports = {
  findOpenLog,
  findLog,
  findStartableShift,
  shiftsForDay,
  checkCoords,
  clockIn,
  startBreak,
  endBreak,
  clockOut
};
