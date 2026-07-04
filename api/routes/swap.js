const express = require('express');
const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const SwapRequestModel = require('../models/swapRequest');
const { authenticateToken } = require('../middleware/auth');
const { openSwap, assignReplacement, findReplacements } = require('../services/swaps');
const { publishBoardUpdate } = require('../services/boardEvents');

const router = express.Router();

router.use(authenticateToken);

// list swap requests, newest first. ?status=open to filter to one state.
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const requests = await SwapRequestModel.find(filter).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Get swaps error:', error);
    res.status(500).json({ error: 'Failed to fetch swap requests' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;
    const [open, claimed, filled] = await Promise.all([
      SwapRequestModel.countDocuments({ userId, status: 'open' }),
      SwapRequestModel.countDocuments({ userId, status: 'claimed' }),
      SwapRequestModel.countDocuments({ userId, status: 'filled' })
    ]);
    res.json({ open, claimed, filled });
  } catch (error) {
    console.error('Get swap stats error:', error);
    res.status(500).json({ error: 'Failed to fetch swap stats' });
  }
});

// open a swap for one of the user's shifts
router.post('/', async (req, res) => {
  try {
    const { shiftId, reason } = req.body;
    if (!shiftId) return res.status(400).json({ error: 'shiftId is required' });

    const shift = await ShiftModel.findOne({ _id: shiftId, userId: req.user.id });
    if (!shift) return res.status(404).json({ error: 'Shift not found' });

    const existing = await SwapRequestModel.findOne({
      shiftId,
      userId: req.user.id,
      status: { $in: ['open', 'claimed'] }
    });
    if (existing) {
      return res.status(409).json({ error: 'This shift already has an open swap request.' });
    }

    const request = await openSwap(req.user.id, shift, reason || '');
    publishBoardUpdate(req.user.id);
    res.status(201).json(request);
  } catch (error) {
    console.error('Create swap error:', error);
    res.status(500).json({ error: 'Failed to create swap request' });
  }
});

// re-run the candidate search in case availability changed
router.post('/:id/refresh', async (req, res) => {
  try {
    const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!request) return res.status(404).json({ error: 'Swap request not found' });

    const candidates = await findReplacements(req.user.id, {
      date: request.date,
      time: request.time,
      timeEnd: request.timeEnd,
      position: request.position
    }, request.requestedByName);

    request.candidates = candidates.slice(0, 5);
    await request.save();
    res.json(request);
  } catch (error) {
    console.error('Refresh swap error:', error);
    res.status(500).json({ error: 'Failed to refresh candidates' });
  }
});

// manager picks who covers the shift
router.post('/:id/assign', async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) return res.status(400).json({ error: 'employeeId is required' });

    const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!request) return res.status(404).json({ error: 'Swap request not found' });
    if (request.status === 'filled' || request.status === 'cancelled') {
      return res.status(409).json({ error: `This swap is already ${request.status}.` });
    }

    const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });

    const result = await assignReplacement(req.user.id, request, employee);
    if (result.error) return res.status(409).json({ error: result.error });

    publishBoardUpdate(req.user.id);
    res.json({ message: `Shift reassigned to ${employee.name}.`, request, shift: result.shift });
  } catch (error) {
    console.error('Assign swap error:', error);
    res.status(500).json({ error: 'Failed to assign replacement' });
  }
});

router.post('/:id/cancel', async (req, res) => {
  try {
    const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!request) return res.status(404).json({ error: 'Swap request not found' });
    if (request.status === 'filled') {
      return res.status(409).json({ error: 'This swap is already filled.' });
    }

    request.status = 'cancelled';
    await request.save();

    // clear the flag on the shift
    await ShiftModel.updateOne(
      { _id: request.shiftId, userId: req.user.id },
      { swapRequested: false }
    );

    publishBoardUpdate(req.user.id);
    res.json({ message: 'Swap request cancelled.', request });
  } catch (error) {
    console.error('Cancel swap error:', error);
    res.status(500).json({ error: 'Failed to cancel swap request' });
  }
});

module.exports = router;
