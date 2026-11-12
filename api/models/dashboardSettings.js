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
    showEmployeeHours: { type: Boolean, default: true },
    showSetupChecklist: { type: Boolean, default: true }
  },


  org: {
    timezone: { type: String, default: '' },
    positions: { type: [String], default: [] },
    departments: { type: [String], default: [] }
  },

  // weekly labor budget in dollars. 0 means no budget set, which mutes the warnings.
  budget: {
    weeklyAmount: { type: Number, default: 0 }
  },

  offers: {
    enabled: { type: Boolean, default: true },
    firstTierSize: { type: Number, min: 1, max: 20, default: 3 },
    tierSize: { type: Number, min: 1, max: 50, default: 5 },
    tierMinutes: { type: Number, min: 5, max: 1440, default: 20 },
    maxTiers: { type: Number, min: 1, max: 10, default: 4 },
    autoAssign: { type: Boolean, default: false }
  },

  // overtime and break rules. anything unset falls back to config/payRules.js,
  // so an account that predates this still works.
  payroll: {
    dailyOvertimeAfter: { type: Number, default: 8 },
    dailyDoubleAfter: { type: Number, default: 12 },
    weeklyOvertimeAfter: { type: Number, default: 40 },
    seventhDayRule: { type: Boolean, default: false },
    overtimeMultiplier: { type: Number, default: 1.5 },
    doubleMultiplier: { type: Number, default: 2 },
    nightPremiumPerHour: { type: Number, default: 0 },
    nightStartHour: { type: Number, min: 0, max: 23, default: 22 },
    nightEndHour: { type: Number, min: 0, max: 23, default: 6 },
    weekendPremiumPerHour: { type: Number, default: 0 },
    breakRequiredAfterHours: { type: Number, default: 6 },
    breakMinutes: { type: Number, default: 30 },

    // shortest gap between two shifts. 0 is off and that's the default, turning
    // it on can make a week that used to fill impossible.
    minRestHours: { type: Number, min: 0, max: 24, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = model('DashboardSettings', dashboardSettingsSchema);