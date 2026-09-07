const DashboardSettingsModel = require('../models/dashboardSettings');
const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const ShiftOfferModel = require('../models/shiftOffer');
const SwapRequestModel = require('../models/swapRequest');
const { resolveOfferRules } = require('../config/offerRules');
const { findReplacements, assignReplacement } = require('./swaps');
const { createNotification } = require('./notificationFeed');
const { sendSms } = require('./twilioClient');
const { today } = require('../utils/dateRange');
const { invalidateShifts } = require('./scheduleCache');

async function rulesFor(userId) {
  const settings = await DashboardSettingsModel.findOne({ userId }).select('offers');
  return resolveOfferRules(settings);
}

function tierRange(tier, rules) {
  if (tier <= 1) return { from: 0, size: rules.firstTierSize };
  return {
    from: rules.firstTierSize + (tier - 2) * rules.tierSize,
    size: rules.tierSize
  };
}

function prettyDate(date) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  });
}

function offerHeadline(request) {
  const when = `${prettyDate(request.date)} ${request.time}-${request.timeEnd}`;
  return request.kind === 'open' ? `Open shift: ${when}` : `Cover needed: ${when}`;
}

function offerBody(request, shift) {
  const parts = [];
  if (shift && shift.company) parts.push(shift.company);
  if (request.position) parts.push(request.position);

  const where = parts.length ? ` at ${parts.join(' and ')}` : '';
  const when = `${prettyDate(request.date)}, ${request.time} to ${request.timeEnd}`;

  if (request.kind === 'open') {
    return `A shift on ${when}${where} is up for grabs. Open your offers to take it.`;
  }
  return `${request.requestedByName || 'A teammate'} needs cover on ${when}${where}. Open your offers to take it.`;
}

async function tellCandidate(employee, request, shift) {
  if (employee.linkedUserId) {
    return createNotification({
      userId: employee.linkedUserId,
      type: 'shift_offer',
      title: offerHeadline(request),
      message: offerBody(request, shift),
      relatedType: 'swapRequest',
      relatedId: request._id
    });
  }

  if (!employee.phone) return;

  try {
    await sendSms(employee.phone, `${offerHeadline(request)}. Reply TAKE ${request.date} to claim it.`);
  } catch (error) {
    console.error(`[offers] could not text ${employee.name}:`, error.message);
  }
}

async function sendTier(userId, request, shift, candidates, tier, rules) {
  const { from, size } = tierRange(tier, rules);
  const slice = candidates.slice(from, from + size);
  if (slice.length === 0) return 0;

  const existing = await ShiftOfferModel.find({ swapRequestId: request._id }).select('employeeId');
  const seen = new Set(existing.map((o) => String(o.employeeId)));

  const fresh = slice.filter((c) => !seen.has(String(c.employeeId)));
  if (fresh.length === 0) return 0;

  const employees = await EmployeeModel.find({
    _id: { $in: fresh.map((c) => c.employeeId) },
    userId
  });
  const byId = new Map(employees.map((e) => [String(e._id), e]));

  const expiresAt = new Date(Date.now() + rules.tierMinutes * 60 * 1000);
  let sent = 0;

  for (const candidate of fresh) {
    const employee = byId.get(String(candidate.employeeId));
    if (!employee) continue;

    await ShiftOfferModel.create({
      userId,
      swapRequestId: request._id,
      shiftId: request.shiftId,
      employeeId: employee._id,
      employeeName: employee.name,
      kind: request.kind,
      date: request.date,
      time: request.time,
      timeEnd: request.timeEnd,
      company: shift ? shift.company : '',
      position: request.position || '',
      notes: request.reason || '',
      tier,
      score: candidate.score,
      reasons: candidate.reasons,
      expiresAt
    });

    await tellCandidate(employee, request, shift);
    sent += 1;
  }

  return sent;
}

function rankFor(userId, request) {
  return findReplacements(userId, {
    date: request.date,
    time: request.time,
    timeEnd: request.timeEnd,
    position: request.position
  }, request.requestedByName || null);
}

async function startOffers(userId, request) {
  const rules = await rulesFor(userId);
  if (!rules.enabled) return { sent: 0, tier: 0 };
  if (request.date < today()) return { sent: 0, tier: 0 };

  const [shift, candidates] = await Promise.all([
    ShiftModel.findOne({ _id: request.shiftId, userId }),
    rankFor(userId, request)
  ]);

  const sent = await sendTier(userId, request, shift, candidates, 1, rules);
  return { sent, tier: 1 };
}

async function withdrawForRequest(swapRequestId, keepOfferId) {
  const filter = { swapRequestId, status: 'sent' };
  if (keepOfferId) filter._id = { $ne: keepOfferId };

  const result = await ShiftOfferModel.updateMany(filter, {
    status: 'withdrawn',
    respondedAt: new Date()
  });

  return result.modifiedCount || 0;
}

function myOffers(employee) {
  return ShiftOfferModel.find({
    employeeId: employee._id,
    status: 'sent',
    expiresAt: { $gt: new Date() },
    date: { $gte: today() }
  }).sort({ date: 1, time: 1 });
}

async function acceptOffer(employee, offerId) {
  const offer = await ShiftOfferModel.findOneAndUpdate(
    {
      _id: offerId,
      employeeId: employee._id,
      status: 'sent',
      expiresAt: { $gt: new Date() }
    },
    { status: 'accepted', respondedAt: new Date() },
    { new: true }
  );

  if (!offer) {
    return { error: 'That offer is no longer open. It either ran out or somebody else took it.' };
  }

  const request = await SwapRequestModel.findOneAndUpdate(
    { _id: offer.swapRequestId, status: 'open' },
    { status: 'claimed', claimedById: employee._id, claimedByName: employee.name },
    { new: true }
  );

  if (!request) {
    offer.status = 'withdrawn';
    offer.respondedAt = new Date();
    await offer.save();
    return { error: 'Somebody got there first, this shift is already taken.' };
  }

  await withdrawForRequest(request._id, offer._id);

  const rules = await rulesFor(offer.userId);
  const when = `${offer.date} ${offer.time}-${offer.timeEnd}`;

  let assigned = false;
  let title = `${employee.name} took a shift`;
  let message = `${employee.name} claimed ${when}. Confirm it on the swaps page to make it theirs.`;

  if (rules.autoAssign) {
    const result = await assignReplacement(offer.userId, request, employee);
    if (result.error) {
      title = 'A claimed shift could not be filled';
      message = `${employee.name} took ${when} but it did not go through: ${result.error}`;
    } else {
      assigned = true;
      message = `${employee.name} took ${when} and it is on their schedule now.`;
    }
  }

  await createNotification({
    userId: offer.userId,
    type: 'shift_offer',
    title,
    message,
    relatedType: 'swapRequest',
    relatedId: request._id
  });

  await invalidateShifts(request.userId);
  return { offer, request, assigned };
}

async function declineOffer(employee, offerId) {
  const offer = await ShiftOfferModel.findOneAndUpdate(
    { _id: offerId, employeeId: employee._id, status: 'sent' },
    { status: 'declined', respondedAt: new Date() },
    { new: true }
  );

  if (!offer) return { error: 'That offer is no longer open.' };

  await invalidateShifts(offer.userId);
  return { offer };
}

async function giveUp(request) {
  request.offersExhaustedAt = new Date();
  await request.save();

  await createNotification({
    userId: request.userId,
    type: 'shift_offer',
    title: 'Nobody took an open shift',
    message: `${request.date} ${request.time}-${request.timeEnd} went to everyone who could work it and is still unfilled. You will need to sort cover yourself.`,
    relatedType: 'swapRequest',
    relatedId: request._id
  });
}

async function escalateRequest(request) {
  const rules = await rulesFor(request.userId);

  const highest = await ShiftOfferModel.findOne({ swapRequestId: request._id })
    .sort({ tier: -1 })
    .select('tier');

  const nextTier = (highest ? highest.tier : 0) + 1;

  if (nextTier > rules.maxTiers) {
    await giveUp(request);
    return 0;
  }

  const [shift, candidates] = await Promise.all([
    ShiftModel.findOne({ _id: request.shiftId, userId: request.userId }),
    rankFor(request.userId, request)
  ]);

  const sent = await sendTier(request.userId, request, shift, candidates, nextTier, rules);
  if (sent === 0) await giveUp(request);

  return sent;
}

async function runEscalations() {
  const now = new Date();

  const due = await ShiftOfferModel.find({ status: 'sent', expiresAt: { $lte: now } })
    .select('swapRequestId');

  if (due.length === 0) return { expired: 0, widened: 0, sent: 0 };

  const requestIds = [...new Set(due.map((o) => String(o.swapRequestId)))];

  const expired = await ShiftOfferModel.updateMany(
    { status: 'sent', expiresAt: { $lte: now } },
    { status: 'expired' }
  );

  const requests = await SwapRequestModel.find({
    _id: { $in: requestIds },
    status: 'open',
    offersExhaustedAt: null,
    date: { $gte: today() }
  });

  let widened = 0;
  let sent = 0;

  for (const tenantId of new Set(requests.map((r) => String(r.userId)))) {
    await invalidateShifts(tenantId);
  }

  for (const request of requests) {
    try {
      const count = await escalateRequest(request);
      if (count > 0) {
        widened += 1;
        sent += count;
      }
    } catch (error) {
      console.error(`[offers] could not widen ${request._id}:`, error.message);
    }
  }

  return { expired: expired.modifiedCount || 0, widened, sent };
}

async function summarizeByRequest(userId, requestIds) {
  if (requestIds.length === 0) return {};

  const offers = await ShiftOfferModel.find({
    userId,
    swapRequestId: { $in: requestIds }
  }).select('swapRequestId status tier');

  const summary = {};

  for (const offer of offers) {
    const key = String(offer.swapRequestId);
    if (!summary[key]) {
      summary[key] = { sent: 0, accepted: 0, declined: 0, expired: 0, withdrawn: 0, tier: 0 };
    }
    summary[key][offer.status] += 1;
    if (offer.tier > summary[key].tier) summary[key].tier = offer.tier;
  }

  return summary;
}

module.exports = {
  startOffers,
  myOffers,
  acceptOffer,
  declineOffer,
  withdrawForRequest,
  runEscalations,
  summarizeByRequest
};
