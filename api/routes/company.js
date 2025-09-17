const express = require('express');
const multer = require('multer');
const fs = require('fs');
const CompanyModel = require('../models/company');

const router = express.Router();
const uploadMiddleware = multer({ dest: 'uploads/' });

// Create company
router.post('/companyshow', uploadMiddleware.single('file'), async (req, res) => {
  const { originalname, path } = req.file;
  const parts = originalname.split('.');
  const ext = parts[parts.length - 1];
  const newPath = `${path}.${ext}`;
  fs.renameSync(path, newPath);

  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;

  try {
    const companyDoc = await CompanyModel.create({
      companyName,
      companyPhoto: newPath,
      companyCity,
      companyCountry,
      companyDate,
      companyCategory,
    });
    res.status(200).json({ message: 'Company created successfully', company: companyDoc });
  } catch (err) {
    console.error('Error creating company:', err);
    res.status(500).json({ message: 'Failed to create company', error: err });
  }
});

// Get companies
router.get('/companyshow', async (req, res) => {
  try {
    const companies = await CompanyModel.find();
    res.status(200).json(companies);
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({ message: 'Failed to fetch companies', error: err });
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