const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const CompanyModel = require('../models/company');
const { detectImage, safeFileName, imageUploadMiddleware } = require('../utils/imageUpload');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { invalidateCompanies } = require('../services/scheduleCache');
const cache = require('../services/cache');
const {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  getUserScopedRecord,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

const uploadMiddleware = imageUploadMiddleware();

// logos live here, and its the only dir we write to or delete from
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// write the image out under our own name, with the extension the bytes say it is
async function storeLogo(file) {
  const detected = detectImage(file.buffer);
  if (!detected) {
    throw new Error('That file is not a valid image');
  }

  const fileName = safeFileName(detected.ext);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, fileName), file.buffer);

  // relative, so the stored value still works if the app moves host
  return `uploads/${fileName}`;
}

// stay inside the uploads dir, or a bad db value points this at ../.env
async function removeLogo(storedPath) {
  if (!storedPath) return;

  const fileName = path.basename(storedPath);
  const target = path.resolve(UPLOAD_DIR, fileName);

  if (!target.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) return;

  await fs.unlink(target).catch(() => {});
}

// Apply authentication to all routes
router.use(authenticateToken);

// anyone can view companies; only managers change them
router.use((req, res, next) => {
  if (req.method === 'GET') return next();
  return requireCapability('companies.manage')(req, res, next);
});

// Create company
router.post('/companyshow', attachUserId, uploadMiddleware.single('file'), async (req, res) => {
  let newPath = null;

  if (req.file) {
    try {
      newPath = await storeLogo(req.file);
    } catch (fileError) {
      console.error('File upload error:', fileError);
      return res.status(400).json({
        message: 'File upload failed',
        error: fileError.message
      });
    }
  }

  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;

  // Validation
  const errors = [];
  if (!companyName || companyName.trim().length < 2) {
    errors.push('Company name is required and must be at least 2 characters');
  }
  if (!companyCity || companyCity.trim().length < 2) {
    errors.push('City is required and must be at least 2 characters');
  }
  if (!companyCountry || companyCountry.trim().length < 2) {
    errors.push('Country is required and must be at least 2 characters');
  }
  if (!companyCategory || companyCategory.trim().length < 2) {
    errors.push('Category is required and must be at least 2 characters');
  }
  if (!companyDate) {
    errors.push('Registration date is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors
    });
  }

  try {
    const companyData = {
      companyName: companyName.trim(),
      companyCity: companyCity.trim(),
      companyCountry: companyCountry.trim(),
      companyDate,
      companyCategory: companyCategory.trim(),
    };

    // Only add photo if file was uploaded
    if (newPath) {
      companyData.companyPhoto = newPath;
    }

    const companyDoc = await createUserScopedRecord(CompanyModel, req.user.id, companyData);
    await invalidateCompanies(req.user.id);

    res.status(201).json({
      message: 'Company created successfully',
      company: companyDoc
    });
  } catch (err) {
    console.error('Database error creating company:', err);

    // Handle specific MongoDB errors
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Database validation failed',
        error: Object.values(err.errors).map(e => e.message)
      });
    }

    if (err.code === 11000) {
      return res.status(400).json({
        message: 'Company already exists',
        error: 'A company with this information already exists'
      });
    }

    res.status(500).json({
      message: 'Failed to create company',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Get companies (user-scoped)
router.get('/companyshow', async (req, res) => {
  try {
    const companies = await cache.getOrSet(
      cache.key('companies', req.user.id, 'list'),
      { ttl: cache.TTL.companies, tags: cache.tagsFor('companies', req.user.id) },
      () => CompanyModel.find({ userId: req.user.id }).lean()
    );
    res.status(200).json(companies);
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({
      message: 'Failed to fetch companies',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Get individual company by ID (user-scoped)
router.get('/companyshow/:id', async (req, res) => {
  const companyId = req.params.id;

  // Validate ObjectId format
  if (!companyId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ message: 'Invalid company ID format' });
  }

  try {
    const company = await getUserScopedRecord(CompanyModel, req.user.id, companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.status(200).json(company);
  } catch (err) {
    console.error('Error fetching company:', err);
    res.status(500).json({
      message: 'Failed to fetch company',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Delete company
router.delete('/companyshow/:id', checkOwnership('company', 'id'), async (req, res) => {
  const companyId = req.params.id;

  try {
    await removeLogo(req.resource.companyPhoto);

    await deleteUserScopedRecord(CompanyModel, req.user.id, companyId);
    await invalidateCompanies(req.user.id);
    res.status(200).json({ message: 'Company deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Pin the job site. kept off the main company form because that one is
// multipart (it carries the logo), and this is a plain JSON save.
router.put('/companyshow/:id/job-site', checkOwnership('company', 'id'), async (req, res) => {
  const { address, lat, lng, radiusMeters } = req.body;

  const latNum = Number(lat);
  const lngNum = Number(lng);
  const radiusNum = Number(radiusMeters);

  if (!Number.isFinite(latNum) || Math.abs(latNum) > 90) {
    return res.status(400).json({ message: 'Latitude must be between -90 and 90' });
  }
  if (!Number.isFinite(lngNum) || Math.abs(lngNum) > 180) {
    return res.status(400).json({ message: 'Longitude must be between -180 and 180' });
  }
  // under 25m and normal GPS drift locks people out, over 2km and the fence
  // stops meaning anything
  if (!Number.isFinite(radiusNum) || radiusNum < 25 || radiusNum > 2000) {
    return res.status(400).json({ message: 'Radius must be between 25 and 2000 metres' });
  }

  try {
    const company = await updateUserScopedRecord(CompanyModel, req.user.id, req.params.id, {
      jobSite: {
        address: (address || '').trim(),
        lat: latNum,
        lng: lngNum,
        radiusMeters: radiusNum
      }
    });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    await invalidateCompanies(req.user.id);
    res.status(200).json({ message: 'Job site saved', company });
  } catch (err) {
    console.error('Error saving job site:', err);
    res.status(500).json({ message: 'Failed to save job site' });
  }
});

// Update company
router.put('/companyshow/:id', checkOwnership('company', 'id'), uploadMiddleware.single('file'), async (req, res) => {
  const companyId = req.params.id;
  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;
  let newPath = null;

  if (req.file) {
    try {
      newPath = await storeLogo(req.file);
    } catch (fileError) {
      console.error('File upload error:', fileError);
      return res.status(400).json({ message: 'File upload failed', error: fileError.message });
    }

    await removeLogo(req.resource.companyPhoto);
  }

  try {
    const updateFields = {
      companyName,
      companyCity,
      companyCountry,
      companyDate,
      companyCategory,
    };

    if (newPath) {
      updateFields.companyPhoto = newPath;
    }

    const updatedCompany = await updateUserScopedRecord(CompanyModel, req.user.id, companyId, updateFields);
    if (!updatedCompany) {
      return res.status(404).json({ message: 'Company not found' });
    }

    await invalidateCompanies(req.user.id);
    res.status(200).json({ message: 'Company updated successfully', company: updatedCompany });
  } catch (err) {
    console.error('Error updating company:', err);
    res.status(500).json({ message: 'Failed to update company' });
  }
});

module.exports = router;