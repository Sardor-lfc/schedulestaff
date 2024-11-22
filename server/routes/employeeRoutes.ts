import express from 'express';
const router = express.Router();

router.get('/employees', async (req, res) => {
  try {
    const { company, gender, position } = req.query;
    let query: any = {};

    if (company && company !== 'All') query.company = company;
    if (gender && gender !== 'All') query.gender = gender;
    if (position && position !== 'All') query.position = position;

    const Employee = require('../models/Employee');
    const employeeResults = await Employee.find(query)
      .populate('company', 'companyName'); // Populate company details if you have a reference

    res.json(employeeResults);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees' });
  }
}); 