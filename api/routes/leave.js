const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const cache = require('../services/cache');
const { authenticateToken } = require('../middleware/auth');
const { readPage, sendPage } = require('../utils/pagination');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');
const { checkOwnership } = require('../middleware/userScoping');
const {
  listLeaves,
  createLeave,
  setAllowance,
  deleteLeave,
  decideLeave,
  listPending,
  buildLeaveSummary
} = require('../services/leave');

const router = createRouter();

const createLeaveSchema = z.object({
  employeeId: schemas.objectId,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  type: z.string().max(50).optional(),
  description: z.string().max(1000).optional()
}).refine((leave) => leave.endDate >= leave.startDate, {
  message: 'must be on or after startDate',
  path: ['endDate']
});

const rejectLeaveSchema = z.object({
  approvedBy: schemas.objectId.optional(),
  rejectionReason: z.string().max(500).optional()
});

router.use(authenticateToken);

router.get('/', async (req, res) => {
  const { page, limit, skip } = readPage(req.query);
  const { items, total } = await listLeaves(req.user.id, { skip, limit });
  sendPage(res, items, { page, limit, total });
});

router.post('/', validate(createLeaveSchema), async (req, res) => {
  const leave = await createLeave(req.user.id, req.body);
  res.status(201).json(leave);
});

router.put('/allowance/:employeeId', async (req, res) => {
  const leave = await setAllowance(req.user.id, req.params.employeeId, req.body.annualAllowance);
  res.json(leave);
});

router.delete('/:leaveId', checkOwnership('leave', 'leaveId'), async (req, res) => {
  await deleteLeave(req.user.id, req.params.leaveId);
  res.json({ message: 'Leave record deleted successfully' });
});

router.put('/:leaveId/approve', checkOwnership('leave', 'leaveId'), async (req, res) => {
  const leave = await decideLeave(req.user.id, req.params.leaveId, {
    status: 'approved',
    approvedBy: req.body.approvedBy
  });
  res.json(leave);
});

router.put('/:leaveId/reject', checkOwnership('leave', 'leaveId'), validate(rejectLeaveSchema), async (req, res) => {
  const leave = await decideLeave(req.user.id, req.params.leaveId, {
    status: 'rejected',
    approvedBy: req.body.approvedBy,
    rejectionReason: req.body.rejectionReason
  });
  res.json(leave);
});

router.get('/pending', async (req, res) => {
  res.json(await listPending(req.user.id));
});

router.get('/summary', async (req, res) => {
  const summary = await cache.getOrSet(
    cache.key('leave', req.user.id, 'summary'),
    { ttl: cache.TTL.leave, tags: cache.tagsFor('leave', req.user.id) },
    () => buildLeaveSummary(req.user.id)
  );
  res.json(summary);
});

module.exports = router;
