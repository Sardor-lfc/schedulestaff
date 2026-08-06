// talks to the live side of the spring boot optimizer. optimizerClient.js does
// the one-shot autofill, this one is for a published week falling apart.
//
// no greedy fallback on purpose. a replan is a manager waiting for options, so if
// java is down we say so instead of handing them a worse answer.

const EmployeeModel = require('../models/employee');
const { buildPayload, mapResult } = require('./optimizerClient');

const TIMEOUT_MS = 15000;

function baseUrl() {
  const url = process.env.OPTIMIZER_URL;
  if (!url) {
    throw new Error('OPTIMIZER_URL is not set, live replanning is off');
  }
  return url.replace(/\/$/, '');
}

function headers() {
  const out = { 'Content-Type': 'application/json' };
  if (process.env.OPTIMIZER_TOKEN) {
    out['X-Optimizer-Token'] = process.env.OPTIMIZER_TOKEN;
  }
  return out;
}

async function request(method, path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: headers(),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });

    // 204 means still warmng up, ask again. not an eror.
    if (res.status === 204) return null;
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`optimizer returned ${res.status} ${detail}`.trim());
    }
    return res.json();
  } finally {
    clearTimeout(timer);
  }
}

// one plan per manager, so their user id is the plan id. a second one replaces it.
function planIdFor(userId) {
  return String(userId);
}

// a week of real shifts into slots. anything still fine gets pinned so the solver
// can't move it, the broken ones come back empty. without that, asking "who covers
// tuesday" would rewrite monday through sunday.
async function buildSlots(userId, weekShifts, brokenShiftIds) {
  const employees = await EmployeeModel.find({ userId, employmentStatus: 'Active' });
  // shifts store the employe by name in shift.title, like everywhere else
  const idByName = new Map(employees.map(e => [e.name, String(e._id)]));
  const broken = new Set((brokenShiftIds || []).map(String));

  return weekShifts.map(shift => {
    const isBroken = broken.has(String(shift._id));
    // an open or broken shift has nobody on it to pin
    const employeeId = isBroken || shift.isOpen ? null : idByName.get(shift.title) || null;

    return {
      shiftId: String(shift._id),
      date: shift.date,
      time: shift.time,
      timeEnd: shift.timeEnd,
      position: shift.position || '',

      employeeId,
      pinned: Boolean(employeeId),

      // did we already tell them. moving those people is worse.
      notified: !isBroken && Boolean(shift.reminderSentAt)
    };
  });
}

// kicks off a replan and returns. read it with readReplan or streamReplan.
async function startReplan(userId, weekShifts, brokenShiftIds, options = {}) {
  if (!Array.isArray(weekShifts) || weekShifts.length === 0) {
    throw new Error('replan needs at least one shift');
  }

  const slots = await buildSlots(userId, weekShifts, brokenShiftIds);
  const { payload, empById, slotById } = await buildPayload(userId, slots, {
    assumeAvailableIfUnset: options.assumeAvailableIfUnset === true,
    // they're in the plan now, leaving them in busy too would double count them
    excludeShiftIds: slots.map(s => s.shiftId)
  });

  const planId = planIdFor(userId);
  await request('POST', '/replan', {
    planId,
    maxSeconds: options.maxSeconds,
    roster: payload
  });

  return { planId, empById, slotById };
}

// somebody dropped out mid-solve. no restart, the running job picks it up.
async function reportCallOut(userId, shiftIds) {
  const slotIds = (shiftIds || []).map(id => `shift:${id}`);
  if (slotIds.length === 0) return null;
  return request('POST', `/replan/${planIdFor(userId)}/call-out`, { slotIds });
}

// best plan right now. null means it hasn't got one yet.
async function readReplan(userId) {
  return request('GET', `/replan/${planIdFor(userId)}`);
}

async function stopReplan(userId) {
  return request('DELETE', `/replan/${planIdFor(userId)}`);
}

// follows the solver as it improves. onEvent fires on every better plan then once
// with 'done'. hand rolled SSE reader, the format is two lines and a blank one.
async function streamReplan(userId, onEvent, signal) {
  const res = await fetch(`${baseUrl()}/replan/${planIdFor(userId)}/stream`, {
    headers: { ...headers(), Accept: 'text/event-stream' },
    signal
  });
  if (!res.ok) {
    throw new Error(`optimizer stream returned ${res.status}`);
  }

  const decoder = new TextDecoder();
  let buffer = '';

  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });

    // blank line splits events. the tail is half recieved, keep it for next chunk.
    const parts = buffer.split('\n\n');
    buffer = parts.pop();

    for (const part of parts) {
      let name = 'message';
      const dataLines = [];
      for (const line of part.split('\n')) {
        if (line.startsWith('event:')) name = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length === 0) continue;
      try {
        onEvent(name, JSON.parse(dataLines.join('')));
      } catch (err) {
        console.warn('[replan] could not read stream event:', err.message);
      }
    }
  }
}

// the solver answers in ids. turn it back into names, times and what changed.
function mapReplan(result, slotById, empById) {
  if (!result) return null;

  const base = mapResult(result, slotById, empById);
  const nameOf = id => empById.get(id)?.name || null;

  const changes = (result.changes || []).map(change => {
    const slot = slotById.get(change.slotId) || {};
    return {
      shiftId: slot.shiftId || null,
      date: slot.date || null,
      time: slot.time || null,
      timeEnd: slot.timeEnd || null,
      position: slot.position || '',
      from: nameOf(change.fromEmployeeId),
      to: nameOf(change.toEmployeeId),
      wasNotified: change.wasNotified === true
    };
  });

  return {
    planId: result.planId,
    status: result.status,
    score: result.score,
    ...base,
    changes
  };
}

module.exports = {
  startReplan,
  reportCallOut,
  readReplan,
  stopReplan,
  streamReplan,
  mapReplan,
  buildSlots
};
