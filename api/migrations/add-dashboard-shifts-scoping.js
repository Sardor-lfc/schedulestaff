const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const EmployeeModel = require('../models/employee');
const CompanyModel = require('../models/company');
const LeaveModel = require('../models/leave');
const ShiftModel = require('../models/shift');
const ShiftTemplateModel = require('../models/shiftTemplate');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const DashboardSettingsModel = require('../models/dashboardSettings');
const UserModel = require('../models/User');

/**
 * Migration script to add user scoping to Dashboard and Shifts data
 * This script creates the new collections for the enhanced functionality
 */
async function migrateDashboardShiftsScoping() {
  console.log('Starting Dashboard and Shifts user scoping migration...\n');

  try {
    // Connect to database
    await connectDatabase();
    console.log('✅ Connected to database');

    // Find or create a default admin user for existing records
    let defaultUser = await UserModel.findOne({ username: 'admin' });

    if (!defaultUser) {
      console.log('📝 Creating default admin user for existing records...');
      defaultUser = await UserModel.create({
        username: 'admin',
        firstName: 'System',
        lastName: 'Admin',
        fullName: 'System Admin',
        email: 'admin@schedulestaff.com',
        authProvider: 'local',
        password: 'admin123' // Should be changed after migration
      });
      console.log(`✅ Created default admin user with ID: ${defaultUser._id}`);
    } else {
      console.log(`✅ Using existing admin user with ID: ${defaultUser._id}`);
    }

    // Create indexes for new collections
    console.log('\n📊 Creating database indexes...');

    // Shift indexes
    await ShiftModel.collection.createIndex({ userId: 1, date: 1 });
    await ShiftModel.collection.createIndex({ userId: 1, title: 1 });
    await ShiftModel.collection.createIndex({ userId: 1, company: 1 });
    console.log('✅ Created Shift collection indexes');

    // ShiftTemplate indexes
    await ShiftTemplateModel.collection.createIndex({ userId: 1, name: 1 });
    await ShiftTemplateModel.collection.createIndex({ userId: 1, isActive: 1 });
    console.log('✅ Created ShiftTemplate collection indexes');

    // EmployeeAvailability indexes
    await EmployeeAvailabilityModel.collection.createIndex({
      userId: 1, employeeId: 1, dayOfWeek: 1
    }, { unique: true });
    await EmployeeAvailabilityModel.collection.createIndex({ userId: 1, isAvailable: 1 });
    console.log('✅ Created EmployeeAvailability collection indexes');

    // DashboardSettings index
    await DashboardSettingsModel.collection.createIndex({ userId: 1 }, { unique: true });
    console.log('✅ Created DashboardSettings collection indexes');

    // Create sample data for demonstration
    console.log('\n🎯 Creating sample Dashboard and Shifts data...');

    // Create default dashboard settings for admin user
    const existingSettings = await DashboardSettingsModel.findOne({ userId: defaultUser._id });
    if (!existingSettings) {
      const defaultDashboardSettings = {
        userId: defaultUser._id,
        calendarView: 'month',
        preferences: {
          defaultStartTime: '09:00',
          defaultEndTime: '17:00',
          timeFormat: '12h',
          weekStartsOn: 0,
          showWeekends: true,
          autoSaveShifts: true
        },
        labels: [
          { label: 'Work', checked: true, color: '#3b82f6' },
          { label: 'Meeting', checked: true, color: '#ef4444' },
          { label: 'Training', checked: true, color: '#10b981' }
        ],
        notifications: {
          shiftReminders: true,
          conflictAlerts: true,
          dailyDigest: false,
          emailNotifications: false
        },
        layout: {
          sidebarCollapsed: false,
          showMiniCalendar: true,
          showUpcomingShifts: true,
          showEmployeeHours: true
        }
      };

      await DashboardSettingsModel.create(defaultDashboardSettings);
      console.log('✅ Created default dashboard settings');
    }

    // Create sample shift templates
    const existingTemplates = await ShiftTemplateModel.find({ userId: defaultUser._id });
    if (existingTemplates.length === 0) {
      const sampleTemplates = [
        {
          name: 'Morning Shift',
          time: '08:00',
          timeEnd: '16:00',
          defaultCompany: 'Default Company',
          description: 'Standard morning shift template',
          tags: ['full-time', 'morning'],
          category: 'standard',
          userId: defaultUser._id
        },
        {
          name: 'Evening Shift',
          time: '16:00',
          timeEnd: '00:00',
          defaultCompany: 'Default Company',
          description: 'Standard evening shift template',
          tags: ['full-time', 'evening'],
          category: 'standard',
          userId: defaultUser._id
        },
        {
          name: 'Weekend Shift',
          time: '10:00',
          timeEnd: '18:00',
          defaultCompany: 'Default Company',
          description: 'Weekend shift template',
          tags: ['part-time', 'weekend'],
          category: 'weekend',
          userId: defaultUser._id
        }
      ];

      await ShiftTemplateModel.insertMany(sampleTemplates);
      console.log(`✅ Created ${sampleTemplates.length} sample shift templates`);
    }

    // Create sample shifts (if there are employees)
    const employees = await EmployeeModel.find({ userId: defaultUser._id }).limit(3);
    if (employees.length > 0) {
      const existingShifts = await ShiftModel.find({ userId: defaultUser._id });
      if (existingShifts.length === 0) {
        const today = new Date();
        const sampleShifts = [];

        // Create shifts for the next 7 days
        for (let i = 0; i < 7; i++) {
          const shiftDate = new Date(today);
          shiftDate.setDate(today.getDate() + i);
          const dateString = shiftDate.toISOString().split('T')[0];

          employees.forEach((employee, empIndex) => {
            const startHour = 9 + (empIndex * 2); // Stagger start times
            const endHour = startHour + 8;

            sampleShifts.push({
              title: employee.name,
              time: `${startHour.toString().padStart(2, '0')}:00`,
              timeEnd: `${endHour.toString().padStart(2, '0')}:00`,
              date: dateString,
              day: shiftDate.valueOf(),
              email: employee.email,
              company: employee.company || 'Default Company',
              userId: defaultUser._id,
              priority: 'medium',
              status: 'scheduled'
            });
          });
        }

        await ShiftModel.insertMany(sampleShifts);
        console.log(`✅ Created ${sampleShifts.length} sample shifts`);
      }

      // Create sample employee availability
      const existingAvailability = await EmployeeAvailabilityModel.find({ userId: defaultUser._id });
      if (existingAvailability.length === 0) {
        const sampleAvailability = [];

        employees.forEach(employee => {
          // Monday to Friday availability
          for (let day = 1; day <= 5; day++) {
            sampleAvailability.push({
              employeeId: employee._id.toString(),
              employeeName: employee.name,
              dayOfWeek: day,
              startTime: '09:00',
              endTime: '17:00',
              isAvailable: true,
              userId: defaultUser._id,
              notes: 'Standard weekday availability'
            });
          }
        });

        await EmployeeAvailabilityModel.insertMany(sampleAvailability);
        console.log(`✅ Created availability records for ${employees.length} employees`);
      }
    }

    // Verify migration
    console.log('\n🔍 Verifying migration...');
    const shiftCount = await ShiftModel.countDocuments({ userId: defaultUser._id });
    const templateCount = await ShiftTemplateModel.countDocuments({ userId: defaultUser._id });
    const availabilityCount = await EmployeeAvailabilityModel.countDocuments({ userId: defaultUser._id });
    const settingsCount = await DashboardSettingsModel.countDocuments({ userId: defaultUser._id });

    console.log(`✅ Shifts with userId: ${shiftCount}`);
    console.log(`✅ Shift templates with userId: ${templateCount}`);
    console.log(`✅ Employee availability records: ${availabilityCount}`);
    console.log(`✅ Dashboard settings records: ${settingsCount}`);

    console.log('\n🎉 Dashboard and Shifts migration completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Test the new API endpoints with authentication');
    console.log('2. Update frontend to use API instead of localStorage');
    console.log('3. Migrate existing localStorage data to user accounts');
    console.log('4. Configure client-side context to use API calls');
    console.log('5. Test shift conflict detection and recurring shifts');

    console.log('\n🔗 New API Endpoints Available:');
    console.log('   - /shifts (GET, POST, PUT, DELETE)');
    console.log('   - /shift-templates (GET, POST, PUT, DELETE, PATCH)');
    console.log('   - /dashboard/settings (GET, PUT, PATCH)');
    console.log('   - /dashboard/labels (GET, POST, PUT, DELETE)');
    console.log('   - /dashboard/availability (GET, POST, PUT, DELETE)');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateDashboardShiftsScoping();
}

module.exports = migrateDashboardShiftsScoping;