const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');
const settings = require('../controllers/dashboardController');
const availability = require('../controllers/availabilityController');

const router = createRouter();

const availabilityFields = {
  employeeId: z.string().min(1, 'is required'),
  employeeName: z.string().trim().min(1, 'is required'),
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: schemas.time,
  endTime: schemas.time,
  isAvailable: z.boolean().optional().default(true),
  notes: z.string().max(500).optional().default(''),
  isRecurring: z.boolean().optional().default(true)
};

const createAvailabilitySchema = z.object(availabilityFields);
const updateAvailabilitySchema = z.object(availabilityFields).partial();

const weeklyAvailabilitySchema = z.object({
  availabilitySchedule: z.array(
    z.object(availabilityFields).omit({ employeeId: true })
  ).max(7)
});

router.use(authenticateToken);

// Settings
router.get('/settings', settings.getSettings);
router.put('/settings', settings.updateSettings);
router.patch('/settings/:settingKey', settings.patchSetting);

// Labels
router.get('/labels', settings.getLabels);
router.post('/labels', settings.createLabel);
router.put('/labels/:labelIndex', settings.updateLabel);
router.delete('/labels/:labelIndex', settings.deleteLabel);

// Employee availability
router.get('/availability', availability.getAvailability);
router.post('/availability', validate(createAvailabilitySchema), availability.createAvailability);
router.put('/availability/:availabilityId', validate(updateAvailabilitySchema), availability.updateAvailability);
router.delete('/availability/:availabilityId', availability.deleteAvailability);
router.put('/availability/employee/:employeeId', validate(weeklyAvailabilitySchema), availability.bulkUpdateAvailability);

module.exports = router;
