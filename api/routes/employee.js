const express = require('express');
const multer = require('multer');
const fs = require('fs');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();
const uploadMiddleware = multer({ dest: 'uploads/' });

// Apply authentication to all routes
router.use(authenticateToken);

// Create employee
router.post('/', attachUserId, uploadMiddleware.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'File upload is required' });
  }

  const { originalname, path } = req.file;
  const parts = originalname.split('.');
  const ext = parts[parts.length - 1];
  const newPath = `${path}.${ext}`;
  fs.renameSync(path, newPath);

  const { name, position, company, gender, email } = req.body;

  try {
    const employeeData = {
      name,
      position,
      company,
      gender,
      email,
      picture: newPath,
      userId: req.user.id
    };

    const employeeDoc = await createUserScopedRecord(EmployeeModel, req.user.id, employeeData);
    res.json(employeeDoc);
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ error: 'Failed to create Employee' });
  }
});

// Get all employees (user-scoped)
router.get('/', async (req, res) => {
  try {
    const employees = await getUserScopedData(EmployeeModel, req.user.id);
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Delete employee
router.delete('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  const { employeeId } = req.params;

  try {
    // Delete the file if it exists
    if (req.resource.picture && fs.existsSync(req.resource.picture)) {
      fs.unlinkSync(req.resource.picture);
    }

    await deleteUserScopedRecord(EmployeeModel, req.user.id, employeeId);
    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update employee
router.put('/:employeeId', checkOwnership('employee', 'employeeId'), uploadMiddleware.single('file'), async (req, res) => {
  const { employeeId } = req.params;
  const { name, position, company, gender, email } = req.body;

  try {
    let updateData = { name, position, company, gender, email };

    // Handle file upload if present
    if (req.file) {
      const { originalname, path } = req.file;
      const parts = originalname.split('.');
      const ext = parts[parts.length - 1];
      const newPath = `${path}.${ext}`;
      fs.renameSync(path, newPath);
      updateData.picture = newPath;

      // Delete old picture if exists
      if (req.resource.picture && fs.existsSync(req.resource.picture)) {
        fs.unlinkSync(req.resource.picture);
      }
    }

    const updatedEmployee = await updateUserScopedRecord(
      EmployeeModel,
      req.user.id,
      employeeId,
      updateData
    );

    if (!updatedEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.status(200).json(updatedEmployee);
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;