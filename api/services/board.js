// today + next 7 days of shifts with their confirmation state, plus the counts
// the board tiles show. this is what the live board renders.

const ShiftModel = require('../models/shift');

function addDays(dateString, days) {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

async function buildBoard(userId) {
  const today = new Date().toISOString().split('T')[0];
  const end = addDays(today, 7);

  const shifts = await ShiftModel.find({
    userId,
    date: { $gte: today, $lte: end },
    status: { $ne: 'cancelled' }
  }).sort({ date: 1, time: 1 }).lean();

  const summary = { total: 0, confirmed: 0, pending: 0, declined: 0, openSwaps: 0, needsAttention: 0 };

  const rows = shifts.map((s) => {
    const confirmation = s.confirmation || 'pending';
    summary.total += 1;
    if (summary[confirmation] !== undefined) summary[confirmation] += 1;
    if (s.swapRequested) summary.openSwaps += 1;
    // declined shifts and open swaps are what a manager needs to act on
    if (confirmation === 'declined' || s.swapRequested) summary.needsAttention += 1;

    return {
      _id: s._id.toString(),
      title: s.title,
      date: s.date,
      time: s.time,
      timeEnd: s.timeEnd,
      company: s.company,
      confirmation,
      swapRequested: !!s.swapRequested,
      reminded: !!s.reminderSentAt
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    range: { start: today, end },
    summary,
    shifts: rows
  };
}

module.exports = { buildBoard };
