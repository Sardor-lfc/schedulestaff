const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// where someone was standing when they punched. lat/lng come from the browser,
// ip and device come off the request. written once, never edited.
const punchSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  accuracy: { type: Number, default: null },       // metres, how sure the browser is
  distanceMeters: { type: Number, default: null }, // how far off the job site pin
  ip: { type: String, default: '' },
  device: { type: String, default: '' },           // user agent string
  capturedAt: { type: Date, default: Date.now }
}, { _id: false });

// copy of the job site as it stood at clock in. we snapshot it so moving the
// company pin later doesn't rewrite old entries.
const jobSiteSchema = new Schema({
  companyName: { type: String, default: '' },
  locationName: { type: String, default: '' },
  address: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  radiusMeters: { type: Number, required: true }
}, { _id: false });

// a break inside an entry. unpaid ones come off the worked hours, paid ones don't.
const breakSchema = new Schema({
  start: { type: String, required: true },  // HH:mm
  end: { type: String, default: null },     // HH:mm, null while on break
  paid: { type: Boolean, default: false }
});

// one line per correction. it's in the audit log too, but the timesheet needs to
// show it right next to the row.
const editSchema = new Schema({
  field: { type: String, required: true },
  from: { type: String, default: '' },
  to: { type: String, default: '' },
  reason: { type: String, default: '' },
  editedByName: { type: String, default: '' },
  editedAt: { type: Date, default: Date.now }
}, { _id: false });

// an actual worked time entry, separate from the scheduled shift. clockOut is
// null while the person is still on the clock. we match employees by name to
// stay consistent with how shifts store them (shift.title).
const timeLogSchema = new Schema({
  employeeName: { type: String, required: true },
  employeeEmail: { type: String, default: '' },
  date: { type: String, required: true }, // YYYY-MM-DD
  clockIn: { type: String, required: true }, // HH:mm
  clockOut: { type: String, default: null }, // HH:mm, null while still clocked in
  notes: { type: String, default: '' },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

  breaks: { type: [breakSchema], default: [] },

  // pending until a manager looks at it. locked means payroll has been run on it
  // and nobody edits it again, not even an admin.
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedByName: { type: String, default: '' },
  reviewedAt: { type: Date, default: null },
  reviewNote: { type: String, default: '' },
  locked: { type: Boolean, default: false },
  lockedAt: { type: Date, default: null },

  edits: { type: [editSchema], default: [] },

  // filled in when the entry came from someone starting a shift on the clock
  // page. manual entries (a manager typing in past hours) leave these empty.
  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', default: null },
  jobSite: { type: jobSiteSchema, default: null },
  clockInLocation: { type: punchSchema, default: null },
  clockOutLocation: { type: punchSchema, default: null }
}, {
  timestamps: true
});

timeLogSchema.index({ userId: 1, date: 1 });
timeLogSchema.index({ userId: 1, employeeName: 1 });
timeLogSchema.index({ userId: 1, shiftId: 1 });
timeLogSchema.index({ userId: 1, approvalStatus: 1 });

module.exports = model('TimeLog', timeLogSchema);
