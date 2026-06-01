const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { attachUserId } = require('../middleware/userScoping');
const settings = require('../controllers/dashboardController');
const availability = require('../controllers/availabilityController');

const router = express.Router();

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
router.post('/availability', attachUserId, availability.createAvailability);
router.put('/availability/:availabilityId', availability.updateAvailability);
router.delete('/availability/:availabilityId', availability.deleteAvailability);
router.put('/availability/employee/:employeeId', availability.bulkUpdateAvailability);

module.exports = router;
