
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const ShiftModel = require('../models/shift');

const BATCH_SIZE = 500;

async function backfillPublishedShifts() {
  try {
    await connectDatabase();
    console.log('Connected to database');

    const total = await ShiftModel.countDocuments({ publishedAt: null });
    console.log(`${total} shifts have no publish state yet`);

    if (total === 0) {
      console.log('Nothing to do.');
      return;
    }

    const publishedAt = new Date();
    let done = 0;

    while (done < total) {
      const batch = await ShiftModel.find({ publishedAt: null })
        .select('date time timeEnd title company position')
        .limit(BATCH_SIZE)
        .lean();

      if (batch.length === 0) break;

      await ShiftModel.bulkWrite(batch.map((shift) => ({
        updateOne: {
          filter: { _id: shift._id },
          update: {
            $set: {
              publishedAt,
              publishedVersion: {
                date: shift.date || '',
                time: shift.time || '',
                timeEnd: shift.timeEnd || '',
                title: shift.title || '',
                company: shift.company || '',
                position: shift.position || ''
              }
            }
          }
        }
      })));

      done += batch.length;
      console.log(`  ${done}/${total}`);
    }

    await ShiftModel.collection.createIndex({ userId: 1, publishedAt: 1, date: 1 });
    await ShiftModel.collection.createIndex({ userId: 1, title: 1, publishedAt: 1, date: 1 });

    console.log(`Done. ${done} shifts marked as published.`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  backfillPublishedShifts();
}

module.exports = { backfillPublishedShifts };
