const express = require('express');
const AvailabilityRequestModel = require('../models/availabilityRequest');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { checkOwnership } = require('../middleware/userScoping');
const {
  getPendingRequests,
  approveRequest,
  rejectRequest
} = require('../services/availabilityRequests');

const { invalidateAvailability } = require('../services/scheduleCache');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('availability.approve'));

function reviewerName(req) {
  return req.user.fullName || req.user.username || 'A manager';
}

// approveRequest/rejectRequest tag the errors a manager needs to read with a
// status. anything without one is a real bug, so it becomes a 500.
function handleError(res, error, fallback) {
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(fallback, error);
  res.status(500).json({ error: fallback });
}

// the manager's queue: everything still waiting on a decision
router.get('/pending', async (req, res) => {
  try {
    const requests = await getPendingRequests(req.user.id);
    res.json(requests);
  } catch (error) {
    handleError(res, error, 'Failed to fetch availability requests');
  }
});

// approve one day. creates the shift and texts the employee.
router.put('/:requestId/approve', checkOwnership('availabilityRequest', 'requestId'), async (req, res) => {
  try {
    const { request, shift } = await approveRequest(req.resource, reviewerName(req));
    await invalidateAvailability(req.user.id);
    res.json({ request, shift });
  } catch (error) {
    handleError(res, error, 'Failed to approve availability request');
  }
});

router.put('/:requestId/reject', checkOwnership('availabilityRequest', 'requestId'), async (req, res) => {
  try {
    const request = await rejectRequest(req.resource, reviewerName(req), req.body.note || '');
    await invalidateAvailability(req.user.id);
    res.json(request);
  } catch (error) {
    handleError(res, error, 'Failed to reject availability request');
  }
});

// approve every pending day that came in on one message. the manager UI groups a
// batch into a single card, so this backs the "approve all" button on it.
//
// we keep going if one day clashes rather than failing the whole batch, and
// report back which ones didn't make it.
router.put('/batch/:batchId/approve', async (req, res) => {
  try {
    const requests = await AvailabilityRequestModel.find({
      batchId: req.params.batchId,
      userId: req.user.id,
      status: 'pending'
    }).sort({ date: 1 });

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Nothing pending in this batch' });
    }

    const reviewer = reviewerName(req);
    const approved = [];
    const failed = [];

    for (const request of requests) {
      try {
        await approveRequest(request, reviewer);
        approved.push(request.date);
      } catch (error) {
        failed.push({ date: request.date, reason: error.message });
      }
    }

    await invalidateAvailability(req.user.id);
    res.json({ approved, failed });
  } catch (error) {
    handleError(res, error, 'Failed to approve availability batch');
  }
});

module.exports = router;
