const express = require('express');
const multer = require('multer');
const fs = require('fs');
const EmployeeModel = require('../models/employee');

const router = express.Router();
const uploadMiddleware = multer({ dest: 'uploads/' });

// Create employee
router.post('/', uploadMiddleware.single('file'), async (req, res) => {
  const { originalname, path } = req.file;
  const parts = originalname.split('.');
  const ext = parts[parts.length - 1];
  const newPath = `${path}.${ext}`;
  fs.renameSync(path, newPath);

  const { name, position, company, gender, email } = req.body;

  try {
    const EmployeeDoc = await EmployeeModel.create({
      name,
      position,
      company,
      gender,
      email,
      picture: newPath,
    });
    res.json(EmployeeDoc);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create Employee' });
  }
});

// Get all employees
router.get('/', async (req, res) => {
  res.json(await EmployeeModel.find())
});

// Delete employee
router.delete('/:employeeId', async (req, res) => {
  const { employeeId } = req.params

  try {
    await EmployeeModel.deleteOne({ _id: employeeId })
    res.status(200).json({ message: 'Employee deleted successfully' })
  } catch (err) {
    console.error('Delete employee error:', err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
});

// Update employee
router.put('/:employeeId', uploadMiddleware.single('file'), async (req, res) => {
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
      const oldEmployee = await EmployeeModel.findById(employeeId);
      if (oldEmployee?.picture && fs.existsSync(oldEmployee.picture)) {
        fs.unlinkSync(oldEmployee.picture);
      }
    }

    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      employeeId,
      updateData,
      { new: true }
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