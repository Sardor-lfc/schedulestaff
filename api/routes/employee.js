const express = require('express');
const EmployeeModel = require('../models/employee');
const SalaryChangeModel = require('../models/salaryChange');
const { uploadImage, deleteImage } = require('../config/s3');
const { recordAudit, diffFields } = require('../services/audit');
const { createInvite } = require('../services/employeeAccess');
const { forgetIdentity } = require('../middleware/auth');
const { listEmployees, invalidateEmployees } = require('../services/employeeDirectory');
const { CLIENT_URL } = require('../config/constants');
const { detectImage, imageUploadMiddleware } = require('../utils/imageUpload');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

function stripSecrets(doc) {
  if (!doc) return doc;
  delete doc.inviteTokenHash;
  delete doc.inviteExpires;
  delete doc.calendarToken;
  return doc;
}

// keep the file in memory instead of writing to disk - we hand the buffer
// straight to S3. 5mb cap and real images only, see utils/imageUpload.js.
const uploadMiddleware = imageUploadMiddleware();

// send on the type we detected, not what the client claimed. an HTML file labelled
// image/png would get stored as text/html and served back as a page.
async function putPhoto(file) {
  const detected = detectImage(file.buffer);
  if (!detected) {
    const err = new Error('That file is not a valid image');
    err.statusCode = 400;
    throw err;
  }
  return uploadImage(file.buffer, detected.ext, detected.mime);
}

// Apply authentication to all routes
router.use(authenticateToken);

// Create employee
router.post('/', requireCapability('employees.manage'), attachUserId, uploadMiddleware.single('file'), async (req, res) => {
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
    dateOfBirth,
    contractEndDate,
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

    // upload the photo to S3 and store the URL it gives back
    if (req.file) {
      const { url } = await putPhoto(req.file);
      employeeData.picture = url;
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
    if (dateOfBirth !== undefined && dateOfBirth !== null && dateOfBirth !== '') employeeData.dateOfBirth = new Date(dateOfBirth);
    if (contractEndDate !== undefined && contractEndDate !== null && contractEndDate !== '') employeeData.contractEndDate = new Date(contractEndDate);
    if (employmentStatus !== undefined && employmentStatus !== null) employeeData.employmentStatus = employmentStatus;
    if (workType !== undefined && workType !== null) employeeData.workType = workType;
    if (salary !== undefined && salary !== null && salary !== '') employeeData.salary = Number(salary);
    if (hourlyRate !== undefined && hourlyRate !== null && hourlyRate !== '') employeeData.hourlyRate = Number(hourlyRate);
    if (notes !== undefined && notes !== null) employeeData.notes = notes;

    const employeeDoc = await createUserScopedRecord(EmployeeModel, req.user.id, employeeData);
    await invalidateEmployees(req.user.id);

    res.json(employeeDoc);
  } catch (error) {
    console.error('Create employee error:', error);
    if (error.statusCode === 400) return res.status(400).json({ error: error.message });
    res.status(500).json({ error: 'Failed to create Employee' });
  }
});

// Get all employees (user-scoped)
router.get('/', async (req, res) => {
  try {
    const employees = await listEmployees(req.user.id, req.query);
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get single employee by ID (user-scoped)
router.get('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    res.json(stripSecrets(req.resource.toObject()));
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// make a single-use invite link the manager hands over. the employee sets their
// own login when they accept and it links back to this record.
router.post('/:employeeId/invite', requireCapability('employees.manage'), checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const employee = req.resource;

    if (employee.linkedUserId) {
      return res.status(409).json({ error: 'This employee already has a login' });
    }

    const rawToken = await createInvite(employee);
    await invalidateEmployees(req.user.id);
    const base = CLIENT_URL || '';
    const inviteUrl = `${base}/accept-invite?token=${rawToken}`;

    await recordAudit(req, {
      action: 'employee.invite',
      entityType: 'employee',
      entityId: employee._id,
      entityName: employee.name,
      summary: `Invited ${employee.name} to create a login`
    });

    res.json({ inviteUrl, expiresAt: employee.inviteExpires });
  } catch (error) {
    console.error('Invite employee error:', error);
    res.status(500).json({ error: 'Failed to create invite' });
  }
});

// cut off an employee's login. we leave the User row alone so their history
// stays, just drop the link so it no longer resolves to a record.
router.post('/:employeeId/revoke-access', requireCapability('employees.manage'), checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const employee = req.resource;
    const had = employee.linkedUserId;

    employee.linkedUserId = null;
    employee.inviteTokenHash = null;
    employee.inviteExpires = null;
    await employee.save();
    await invalidateEmployees(req.user.id);
    if (had) await forgetIdentity(String(had));

    await recordAudit(req, {
      action: 'employee.revokeAccess',
      entityType: 'employee',
      entityId: employee._id,
      entityName: employee.name,
      summary: `Revoked ${employee.name}'s login access`
    });

    res.json({ revoked: Boolean(had) });
  } catch (error) {
    console.error('Revoke access error:', error);
    res.status(500).json({ error: 'Failed to revoke access' });
  }
});

// Delete employee
router.delete('/:employeeId', requireCapability('employees.manage'), checkOwnership('employee', 'employeeId'), async (req, res) => {
  const { employeeId } = req.params;

  try {
    if (req.resource.picture) {
      await deleteImage(req.resource.picture).catch(() => {});
    }

    await deleteUserScopedRecord(EmployeeModel, req.user.id, employeeId);
    await invalidateEmployees(req.user.id);
    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update employee (without file upload - for JSON data like skills, etc.)
router.put('/:employeeId', requireCapability('employees.manage'), checkOwnership('employee', 'employeeId'), async (req, res) => {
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
    dateOfBirth,
    contractEndDate,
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
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth || null;
    if (contractEndDate !== undefined) updateData.contractEndDate = contractEndDate || null;
    if (employmentStatus !== undefined) updateData.employmentStatus = employmentStatus;
    if (workType !== undefined) updateData.workType = workType;
    if (salary !== undefined) updateData.salary = salary;
    if (hourlyRate !== undefined) updateData.hourlyRate = hourlyRate;
    if (notes !== undefined) updateData.notes = notes;

    if (req.file) {
      const { url } = await putPhoto(req.file);
      updateData.picture = url;

      // get rid of the old photo so we don't pile up orphaned files in S3
      if (req.resource.picture) {
        await deleteImage(req.resource.picture).catch(() => {});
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

    await invalidateEmployees(req.user.id);

    // log pay changes made from the profile too. req.resource is the old doc.
    const before = req.resource;
    const payRows = [];
    if (salary !== undefined && Number(salary) !== Number(before.salary || 0)) {
      payRows.push({ field: 'salary', oldValue: Number(before.salary || 0), newValue: Number(salary) });
    }
    if (hourlyRate !== undefined && Number(hourlyRate) !== Number(before.hourlyRate || 0)) {
      payRows.push({ field: 'hourlyRate', oldValue: Number(before.hourlyRate || 0), newValue: Number(hourlyRate) });
    }
    if (payRows.length > 0) {
      await SalaryChangeModel.insertMany(payRows.map(r => ({
        userId: req.user.id,
        employeeId: before._id,
        employeeName: updatedEmployee.name,
        field: r.field,
        oldValue: r.oldValue,
        newValue: r.newValue,
        reason: 'Edited from employee profile',
        source: 'manual',
        changedByName: req.user.fullName || req.user.username || 'Unknown'
      })));
    }

    // record other profile edits for the audit trail
    const fieldChanges = diffFields(before, updatedEmployee, [
      'name', 'position', 'department', 'employmentStatus', 'workType', 'email', 'phone', 'salary', 'hourlyRate'
    ]);
    if (fieldChanges.length > 0) {
      await recordAudit(req, {
        action: 'employee.update',
        entityType: 'employee',
        entityId: updatedEmployee._id,
        entityName: updatedEmployee.name,
        changes: fieldChanges,
        summary: `Updated ${updatedEmployee.name}'s profile (${fieldChanges.map(c => c.field).join(', ')})`
      });
    }

    res.status(200).json(updatedEmployee);
  } catch (err) {
    console.error('Update error:', err);
    if (err.statusCode === 400) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = router;