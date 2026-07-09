const express = require('express');
const PromotionModel = require('../models/promotion');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { recordAudit } = require('../services/audit');
const { applySalaryChange } = require('../services/salaryHistory');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// load a promotion the caller owns
async function findOwnedPromotion(req) {
  return PromotionModel.findOne({ _id: req.params.id, userId: req.user.id });
}

// list all promotion requests for this account, newest first
router.get('/', async (req, res) => {
  try {
    const promotions = await PromotionModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(promotions);
  } catch (error) {
    console.error('Get promotions error:', error);
    res.status(500).json({ error: 'Failed to fetch promotions' });
  }
});

// new request. snapshot current position/salary so it still reads right later.
router.post('/', async (req, res) => {
  try {
    const { employeeId, toPosition, newSalary, reason } = req.body;

    const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
    if (!employee) {
      return res.status(403).json({ error: 'Employee not found or does not belong to you' });
    }
    if (!toPosition) {
      return res.status(400).json({ error: 'A new position is required' });
    }

    const promotion = await PromotionModel.create({
      userId: req.user.id,
      employeeId,
      employeeName: employee.name,
      fromPosition: employee.position || '',
      toPosition,
      fromSalary: Number(employee.salary || 0),
      newSalary: Number(newSalary || employee.salary || 0),
      reason: reason || '',
      requestedByName: req.user.fullName || req.user.username || 'Unknown',
      status: 'pending'
    });

    await recordAudit(req, {
      action: 'promotion.request',
      entityType: 'promotion',
      entityId: promotion._id,
      entityName: employee.name,
      summary: `Promotion requested for ${employee.name}: ${promotion.fromPosition || '—'} → ${toPosition}`
    });

    res.json(promotion);
  } catch (error) {
    console.error('Create promotion error:', error);
    res.status(500).json({ error: 'Failed to create promotion request' });
  }
});

// manager sign-off, only valid while still pending
router.put('/:id/manager-approve', async (req, res) => {
  try {
    const promotion = await findOwnedPromotion(req);
    if (!promotion) return res.status(404).json({ error: 'Promotion not found' });
    if (promotion.status !== 'pending') {
      return res.status(400).json({ error: 'Only a pending request can be approved by a manager' });
    }

    promotion.status = 'manager_approved';
    promotion.managerApprovedByName = req.user.fullName || req.user.username || 'Unknown';
    promotion.managerApprovedAt = new Date();
    await promotion.save();

    await recordAudit(req, {
      action: 'promotion.manager_approve',
      entityType: 'promotion',
      entityId: promotion._id,
      entityName: promotion.employeeName,
      summary: `Manager approved promotion for ${promotion.employeeName}`
    });

    res.json(promotion);
  } catch (error) {
    console.error('Manager approve error:', error);
    res.status(500).json({ error: 'Failed to approve promotion' });
  }
});

// HR sign-off. this is the step that actually applies the new position + pay.
router.put('/:id/hr-approve', async (req, res) => {
  try {
    const promotion = await findOwnedPromotion(req);
    if (!promotion) return res.status(404).json({ error: 'Promotion not found' });
    if (promotion.status !== 'manager_approved') {
      return res.status(400).json({ error: 'HR can only approve after the manager has signed off' });
    }

    const employee = await EmployeeModel.findOne({ _id: promotion.employeeId, userId: req.user.id });
    if (!employee) {
      return res.status(404).json({ error: 'Employee no longer exists' });
    }

    // new title first, then the pay change (which saves + logs history)
    employee.position = promotion.toPosition;
    await employee.save();
    await applySalaryChange(req, employee, {
      salary: promotion.newSalary,
      reason: `Promotion to ${promotion.toPosition}`,
      source: 'promotion'
    });

    promotion.status = 'approved';
    promotion.hrApprovedByName = req.user.fullName || req.user.username || 'Unknown';
    promotion.hrApprovedAt = new Date();
    promotion.appliedAt = new Date();
    await promotion.save();

    await recordAudit(req, {
      action: 'promotion.approve',
      entityType: 'promotion',
      entityId: promotion._id,
      entityName: promotion.employeeName,
      changes: [
        { field: 'position', from: promotion.fromPosition, to: promotion.toPosition },
        { field: 'salary', from: promotion.fromSalary, to: promotion.newSalary }
      ],
      summary: `Promotion applied for ${promotion.employeeName}: now ${promotion.toPosition}`
    });

    res.json(promotion);
  } catch (error) {
    console.error('HR approve error:', error);
    res.status(500).json({ error: 'Failed to finalize promotion' });
  }
});

// reject at any stage before it's applied
router.put('/:id/reject', async (req, res) => {
  try {
    const promotion = await findOwnedPromotion(req);
    if (!promotion) return res.status(404).json({ error: 'Promotion not found' });
    if (promotion.status === 'approved' || promotion.status === 'rejected') {
      return res.status(400).json({ error: 'This request is already closed' });
    }

    promotion.status = 'rejected';
    promotion.rejectionReason = req.body.rejectionReason || '';
    promotion.rejectedByName = req.user.fullName || req.user.username || 'Unknown';
    await promotion.save();

    await recordAudit(req, {
      action: 'promotion.reject',
      entityType: 'promotion',
      entityId: promotion._id,
      entityName: promotion.employeeName,
      summary: `Promotion rejected for ${promotion.employeeName}`
    });

    res.json(promotion);
  } catch (error) {
    console.error('Reject promotion error:', error);
    res.status(500).json({ error: 'Failed to reject promotion' });
  }
});

module.exports = router;
