
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');


async function linkShiftsToEmployees() {
  try {
    await connectDatabase();
    console.log('Connected to database');

    const owners = await ShiftModel.distinct('userId', { employeeId: null, isOpen: { $ne: true } });
    console.log(`${owners.length} accounts have shifts with no employee id`);

    let linked = 0;
    let unmatched = 0;

    for (const userId of owners) {
      const employees = await EmployeeModel.find({ userId }).select('name').lean();
      const idByName = new Map(employees.map((e) => [e.name.toLowerCase(), e._id]));

      const names = await ShiftModel.distinct('title', { userId, employeeId: null, isOpen: { $ne: true } });

      for (const name of names) {
        const employeeId = idByName.get(String(name).toLowerCase());

        if (!employeeId) {
          const count = await ShiftModel.countDocuments({ userId, employeeId: null, title: name });
          console.log(`  no employee called "${name}" in ${userId}, ${count} shifts left as they are`);
          unmatched += count;
          continue;
        }

        const result = await ShiftModel.updateMany(
          { userId, employeeId: null, title: name },
          { $set: { employeeId } }
        );
        linked += result.modifiedCount;
      }
    }

    await ShiftModel.collection.createIndex({ userId: 1, employeeId: 1, date: 1 });

    console.log(`Done. ${linked} shifts linked, ${unmatched} could not be matched to an employee.`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  linkShiftsToEmployees();
}

module.exports = { linkShiftsToEmployees };
