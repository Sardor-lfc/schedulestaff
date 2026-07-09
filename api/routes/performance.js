const express = require('express');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { checkOwnership } = require('../middleware/userScoping');
const { recordAudit } = require('../services/audit');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// currentRating is the average of every review's overall score
function averageRating(reviews) {
  const scored = reviews.filter(r => typeof r.overallRating === 'number');
  if (scored.length === 0) return undefined;
  const sum = scored.reduce((total, r) => total + r.overallRating, 0);
  return Math.round((sum / scored.length) * 10) / 10;
}

// every review across all employees, flattened into one list
router.get('/', async (req, res) => {
  try {
    const employees = await EmployeeModel.find({ userId: req.user.id }, 'name position performanceReviews currentRating');

    const reviews = [];
    for (const emp of employees) {
      (emp.performanceReviews || []).forEach((review, index) => {
        reviews.push({
          employeeId: emp._id,
          employeeName: emp.name,
          employeePosition: emp.position,
          index,
          ...review.toObject()
        });
      });
    }

    reviews.sort((a, b) => new Date(b.reviewDate || 0) - new Date(a.reviewDate || 0));
    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch performance reviews' });
  }
});

// one employee's reviews plus their current rating
router.get('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    res.json({
      reviews: req.resource.performanceReviews || [],
      currentRating: req.resource.currentRating
    });
  } catch (error) {
    console.error('Get employee reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// add a review and recompute the rolling average
router.post('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const { reviewDate, reviewer, overallRating, goals, achievements, areasForImprovement, nextReviewDate } = req.body;
    const employee = req.resource;

    const review = {
      reviewDate: reviewDate ? new Date(reviewDate) : new Date(),
      reviewer: reviewer || (req.user.fullName || req.user.username || ''),
      overallRating: overallRating !== undefined ? Number(overallRating) : undefined,
      goals: Array.isArray(goals) ? goals : [],
      achievements: Array.isArray(achievements) ? achievements : [],
      areasForImprovement: Array.isArray(areasForImprovement) ? areasForImprovement : [],
      nextReviewDate: nextReviewDate ? new Date(nextReviewDate) : undefined
    };

    employee.performanceReviews.push(review);
    const oldRating = employee.currentRating;
    employee.currentRating = averageRating(employee.performanceReviews);
    await employee.save();

    await recordAudit(req, {
      action: 'performance.review_added',
      entityType: 'employee',
      entityId: employee._id,
      entityName: employee.name,
      changes: [{ field: 'currentRating', from: oldRating, to: employee.currentRating }],
      summary: `Performance review added for ${employee.name} (rating ${review.overallRating ?? 'n/a'})`
    });

    res.json({ reviews: employee.performanceReviews, currentRating: employee.currentRating });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: 'Failed to add performance review' });
  }
});

// remove a review by its position and recompute the average
router.delete('/:employeeId/:index', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const employee = req.resource;
    const index = Number(req.params.index);
    if (!employee.performanceReviews[index]) {
      return res.status(400).json({ error: 'Review not found' });
    }

    employee.performanceReviews.splice(index, 1);
    employee.currentRating = averageRating(employee.performanceReviews);
    await employee.save();

    await recordAudit(req, {
      action: 'performance.review_removed',
      entityType: 'employee',
      entityId: employee._id,
      entityName: employee.name,
      summary: `Performance review removed for ${employee.name}`
    });

    res.json({ reviews: employee.performanceReviews, currentRating: employee.currentRating });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Failed to delete performance review' });
  }
});

module.exports = router;
