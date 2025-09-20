const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const EmployeeModel = require('../models/employee');
const CompanyModel = require('../models/company');
const LeaveModel = require('../models/leave');
const UserModel = require('../models/User');

/**
 * Migration script to add userId fields to existing records
 * This script assigns existing records to users or creates a default admin user
 */
async function migrateUserScoping() {
  console.log('Starting user scoping migration...\n');

  try {
    // Connect to database
    await connectDatabase();
    console.log('Connected to database');

    // Find or create a default admin user for existing records
    let defaultUser = await UserModel.findOne({ username: 'admin' });

    if (!defaultUser) {
      console.log('Creating default admin user for existing records...');
      defaultUser = await UserModel.create({
        username: 'admin',
        firstName: 'System',
        lastName: 'Admin',
        fullName: 'System Admin',
        email: 'admin@schedulestaff.com',
        authProvider: 'local',
        password: 'admin123' // Should be changed after migration
      });
      console.log(`Created default admin user with ID: ${defaultUser._id}`);
    } else {
      console.log(`Using existing admin user with ID: ${defaultUser._id}`);
    }

    // Migrate Employee records
    console.log('\nMigrating Employee records...');
    const employeesWithoutUserId = await EmployeeModel.find({ userId: { $exists: false } });
    if (employeesWithoutUserId.length > 0) {
      await EmployeeModel.updateMany(
        { userId: { $exists: false } },
        { $set: { userId: defaultUser._id } }
      );
      console.log(`Updated ${employeesWithoutUserId.length} employee records`);
    } else {
      console.log('All employee records already have userId field');
    }

    // Migrate Company records
    console.log('\nMigrating Company records...');
    const companiesWithoutUserId = await CompanyModel.find({ userId: { $exists: false } });
    if (companiesWithoutUserId.length > 0) {
      await CompanyModel.updateMany(
        { userId: { $exists: false } },
        { $set: { userId: defaultUser._id } }
      );
      console.log(`Updated ${companiesWithoutUserId.length} company records`);
    } else {
      console.log('All company records already have userId field');
    }

    // Migrate Leave records
    console.log('\nMigrating Leave records...');
    const leavesWithoutUserId = await LeaveModel.find({ userId: { $exists: false } });
    if (leavesWithoutUserId.length > 0) {
      await LeaveModel.updateMany(
        { userId: { $exists: false } },
        { $set: { userId: defaultUser._id } }
      );
      console.log(`Updated ${leavesWithoutUserId.length} leave records`);
    } else {
      console.log('All leave records already have userId field');
    }

    // Verify migration
    console.log('\nVerifying migration...');
    const employeeCount = await EmployeeModel.countDocuments({ userId: { $exists: true } });
    const companyCount = await CompanyModel.countDocuments({ userId: { $exists: true } });
    const leaveCount = await LeaveModel.countDocuments({ userId: { $exists: true } });

    console.log(`Employees with userId: ${employeeCount}`);
    console.log(`Companies with userId: ${companyCount}`);
    console.log(`Leaves with userId: ${leaveCount}`);

    console.log('\nMigration completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Change the default admin password');
    console.log('2. Create individual user accounts for your team');
    console.log('3. Reassign records to appropriate users if needed');
    console.log('4. Test the API endpoints with authentication');

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateUserScoping();
}

module.exports = migrateUserScoping;