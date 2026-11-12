
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const CompanyModel = require('../models/company');


async function jobSitesToLocations() {
  try {
    await connectDatabase();
    console.log('Connected to database');

    const companies = await CompanyModel.find({
      'jobSite.lat': { $ne: null },
      'jobSite.lng': { $ne: null },
      $or: [{ locations: { $size: 0 } }, { locations: { $exists: false } }]
    });

    console.log(`${companies.length} companies have a pin but no locations yet`);

    for (const company of companies) {
      company.locations.push({
        name: 'Main site',
        address: company.jobSite.address || '',
        lat: company.jobSite.lat,
        lng: company.jobSite.lng,
        radiusMeters: company.jobSite.radiusMeters || 150
      });
      await company.save();
      console.log(`  ${company.companyName}: pin copied to "Main site"`);
    }

    console.log('Done.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  jobSitesToLocations();
}

module.exports = { jobSitesToLocations };
