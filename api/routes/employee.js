const express = require('express');
const multer = require('multer');
const fs = require('fs/promises');
const fssync = require('fs');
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

// only allow images, cap at 5mb so people cant upload random binaries
const uploadMiddleware = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!/^image\//.test(file.mimetype)) {
      return cb(new Error('Only image uploads are allowed'));
    }
    cb(null, true);
  }
});

// Apply authentication to all routes
router.use(authenticateToken);

// Create employee
router.post('/', attachUserId, uploadMiddleware.single('file'), async (req, res) => {
  let picturePath = '';

  if (req.file) {
    const { originalname, path } = req.file;
    const parts = originalname.split('.');
    const ext = parts[parts.length - 1];
    const newPath = `${path}.${ext}`;
    await fs.rename(path, newPath);
    picturePath = newPath;
  }

  const {
    name,
    position,
    company,
    gender,
    email,
    phone,
    address,
    city,
    state,
    zipCode,
    country,
    employeeId,
    department,
    hireDate,
    employmentStatus,
    workType,
    salary,
    hourlyRate,
    notes
  } = req.body;


  try {
    const employeeData = {
      name,
      position,
      company: company || 'Not assigned',
      gender,
      email,
      userId: req.user.id
    };

    // Add picture if uploaded
    if (picturePath) {
      employeeData.picture = picturePath;
    }

    // Add optional fields - check for undefined/null, not falsy (empty strings are valid)
    if (phone !== undefined && phone !== null) employeeData.phone = phone;
    if (address !== undefined && address !== null) employeeData.address = address;
    if (city !== undefined && city !== null) employeeData.city = city;
    if (state !== undefined && state !== null) employeeData.state = state;
    if (zipCode !== undefined && zipCode !== null) employeeData.zipCode = zipCode;
    if (country !== undefined && country !== null) employeeData.country = country;
    if (employeeId !== undefined && employeeId !== null) employeeData.employeeId = employeeId;
    if (department !== undefined && department !== null) employeeData.department = department;
    if (hireDate !== undefined && hireDate !== null) employeeData.hireDate = new Date(hireDate);
    if (employmentStatus !== undefined && employmentStatus !== null) employeeData.employmentStatus = employmentStatus;
    if (workType !== undefined && workType !== null) employeeData.workType = workType;
    if (salary !== undefined && salary !== null && salary !== '') employeeData.salary = Number(salary);
    if (hourlyRate !== undefined && hourlyRate !== null && hourlyRate !== '') employeeData.hourlyRate = Number(hourlyRate);
    if (notes !== undefined && notes !== null) employeeData.notes = notes;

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

// Get single employee by ID (user-scoped)
router.get('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    res.json(req.resource);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// Delete employee
router.delete('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  const { employeeId } = req.params;

  try {
    if (req.resource.picture && fssync.existsSync(req.resource.picture)) {
      await fs.unlink(req.resource.picture).catch(() => {});
    }

    await deleteUserScopedRecord(EmployeeModel, req.user.id, employeeId);
    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update employee (without file upload - for JSON data like skills, etc.)
router.put('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  // Check if this is a multipart request (has file)
  const isMultipart = req.is('multipart/form-data');

  if (isMultipart) {
    // Use multer for file uploads
    return uploadMiddleware.single('file')(req, res, async (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({ error: 'File upload error' });
      }
      await handleEmployeeUpdate(req, res);
    });
  } else {
    // Direct JSON update (no file)
    await handleEmployeeUpdate(req, res);
  }
});

// Extracted update logic
async function handleEmployeeUpdate(req, res) {
  const { employeeId } = req.params;
  const {
    name,
    position,
    company,
    gender,
    email,
    skills,
    certifications,
    availabilityPreferences,
    emergencyContacts,
    performanceReviews,
    currentRating,
    documents,
    phone,
    address,
    city,
    state,
    zipCode,
    country,
    department,
    hireDate,
    employmentStatus,
    workType,
    salary,
    hourlyRate,
    notes
  } = req.body;

  try {
    let updateData = {
      name,
      position,
      company,
      gender,
      email
    };

    // Add optional fields if they exist
    if (skills !== undefined) {
      updateData.skills = skills;
    }
    if (certifications !== undefined) updateData.certifications = certifications;
    if (availabilityPreferences !== undefined) updateData.availabilityPreferences = availabilityPreferences;
    if (emergencyContacts !== undefined) updateData.emergencyContacts = emergencyContacts;
    if (performanceReviews !== undefined) updateData.performanceReviews = performanceReviews;
    if (currentRating !== undefined) updateData.currentRating = currentRating;
    if (documents !== undefined) updateData.documents = documents;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (zipCode !== undefined) updateData.zipCode = zipCode;
    if (country !== undefined) updateData.country = country;
    if (department !== undefined) updateData.department = department;
    if (hireDate !== undefined) updateData.hireDate = hireDate;
    if (employmentStatus !== undefined) updateData.employmentStatus = employmentStatus;
    if (workType !== undefined) updateData.workType = workType;
    if (salary !== undefined) updateData.salary = salary;
    if (hourlyRate !== undefined) updateData.hourlyRate = hourlyRate;
    if (notes !== undefined) updateData.notes = notes;

    if (req.file) {
      const { originalname, path } = req.file;
      const parts = originalname.split('.');
      const ext = parts[parts.length - 1];
      const newPath = `${path}.${ext}`;
      await fs.rename(path, newPath);
      updateData.picture = newPath;

      if (req.resource.picture && fssync.existsSync(req.resource.picture)) {
        await fs.unlink(req.resource.picture).catch(() => {});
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
}

module.exports = router;