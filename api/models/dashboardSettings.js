const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const dashboardSettingsSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // Calendar settings
  calendarView: {
    type: String,
    enum: ['month', 'week', 'day'],
    default: 'month'
  },

  // Dashboard preferences
  preferences: {
    defaultStartTime: { type: String, default: '09:00' },
    defaultEndTime: { type: String, default: '17:00' },
    timeFormat: { type: String, enum: ['12h', '24h'], default: '12h' },
    weekStartsOn: { type: Number, min: 0, max: 6, default: 0 }, // 0 = Sunday
    showWeekends: { type: Boolean, default: true },
    autoSaveShifts: { type: Boolean, default: true }
  },

  // Label/filter settings
  labels: [{
    label: { type: String, required: true },
    checked: { type: Boolean, default: true },
    color: { type: String, default: '#3b82f6' }
  }],

  // Notification settings
  notifications: {
    shiftReminders: { type: Boolean, default: true },
    conflictAlerts: { type: Boolean, default: true },
    dailyDigest: { type: Boolean, default: false },
    emailNotifications: { type: Boolean, default: false }
  },

  // View customization
  layout: {
    sidebarCollapsed: { type: Boolean, default: false },
    showMiniCalendar: { type: Boolean, default: true },
    showUpcomingShifts: { type: Boolean, default: true },
    showEmployeeHours: { type: Boolean, default: true }
  },

  // weekly labor budget in dollars. 0 means no budget set, which mutes the warnings.
  budget: {
    weeklyAmount: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = model('DashboardSettings', dashboardSettingsSchema);