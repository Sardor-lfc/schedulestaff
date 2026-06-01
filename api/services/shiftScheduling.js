const mongoose = require('mongoose');
const ShiftModel = require('../models/shift');
const { timeToMinutes } = require('../utils/timeUtils');
const { createUserScopedRecord } = require('../middleware/userScoping');

// Returns the shifts that clash with newShift. Titles are matched
// case-insensitively and trimmed so "John Smith" and " john smith " count
// as the same employee.
async function checkShiftConflicts(userId, newShift, excludeShiftId = null) {
  const normalizedTitle = String(newShift.title || '').trim();
  const titleRegex = new RegExp(`^${normalizedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

  const filter = {
    userId,
    title: titleRegex,
    date: newShift.date
  };

  if (excludeShiftId) {
    filter._id = { $ne: excludeShiftId };
  }

  const existingShifts = await ShiftModel.find(filter);

  return existingShifts.filter(existingShift => {
    const existingStart = timeToMinutes(existingShift.time);
    const existingEnd = timeToMinutes(existingShift.timeEnd);
    const newStart = timeToMinutes(newShift.time);
    const newEnd = timeToMinutes(newShift.timeEnd);

    return (
      (newStart < existingEnd && newEnd > existingStart) ||
      (existingStart < newEnd && existingEnd > newStart)
    );
  });
}

async function createRecurringShifts(userId, baseShift) {
  const shifts = [];
  const startDate = new Date(baseShift.date);
  const endDate = new Date(baseShift.recurringEndDate);
  let currentDate = new Date(startDate);

  // ObjectId is unique per call, unlike Date.now() which can collide
  const parentRecurringId = new mongoose.Types.ObjectId().toString();

  while (currentDate <= endDate) {
    const shiftData = {
      ...baseShift,
      date: currentDate.toISOString().split('T')[0],
      day: currentDate.valueOf(),
      parentRecurringId,
      isRecurring: false // the individual instances are not themselves recurring
    };

    try {
      const shift = await createUserScopedRecord(ShiftModel, userId, shiftData);
      shifts.push(shift);
    } catch (error) {
      console.error(`Failed to create shift for ${shiftData.date}:`, error);
    }

    switch (baseShift.recurringPattern) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        return shifts;
    }
  }

  return shifts;
}

module.exports = { checkShiftConflicts, createRecurringShifts };
