const express = require('express');
const multer = require('multer');
const fs = require('fs');
const CompanyModel = require('../models/company');

const router = express.Router();
const uploadMiddleware = multer({ dest: 'uploads/' });

// Create company
router.post('/companyshow', uploadMiddleware.single('file'), async (req, res) => {
  let newPath = null;

  // Handle file upload if present
  if (req.file) {
    try {
      const { originalname, path } = req.file;
      const parts = originalname.split('.');
      const ext = parts[parts.length - 1];
      newPath = `${path}.${ext}`;
      fs.renameSync(path, newPath);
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

    const companyDoc = await CompanyModel.create(companyData);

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

// Get companies
router.get('/companyshow', async (req, res) => {
  try {
    const companies = await CompanyModel.find();
    res.status(200).json(companies);
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({
      message: 'Failed to fetch companies',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Get individual company by ID
router.get('/companyshow/:id', async (req, res) => {
  const companyId = req.params.id;

  // Validate ObjectId format
  if (!companyId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ message: 'Invalid company ID format' });
  }

  try {
    const company = await CompanyModel.findById(companyId);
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
router.delete('/companyshow/:id', async (req, res) => {
  const companyId = req.params.id;

  try {
    const company = await CompanyModel.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (company.companyPhoto && fs.existsSync(company.companyPhoto)) {
      fs.unlinkSync(company.companyPhoto);
    }

    await CompanyModel.deleteOne({ _id: companyId });
    res.status(200).json({ message: 'Company deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update company
router.put('/companyshow/:id', uploadMiddleware.single('file'), async (req, res) => {
  const companyId = req.params.id;
  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;
  let newPath = null;

  if (req.file) {
    const { originalname, path } = req.file;
    const parts = originalname.split('.');
    const ext = parts[parts.length - 1];
    newPath = `${path}.${ext}`;
    fs.renameSync(path, newPath);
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

    const updatedCompany = await CompanyModel.findByIdAndUpdate(companyId, updateFields, { new: true });
    if (!updatedCompany) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.status(200).json({ message: 'Company updated successfully', company: updatedCompany });
  } catch (err) {
    console.error('Error updating company:', err);
    res.status(500).json({ message: 'Failed to update company', error: err });
  }
});

module.exports = router;