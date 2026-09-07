const mongoose = require('mongoose')
const { Schema, model } = mongoose

const skillSchema = new Schema({
  name: { type: String, required: true },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Beginner'
  },
  verified: { type: Boolean, default: false },
  dateAcquired: { type: Date, default: Date.now }
}, { _id: false })

const employeeSchema = new Schema(
  {
    // Basic Information
    name: String,
    position: String,
    company: String,
    gender: String,
    email: String,
    picture: String,
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    // Contact Information
    phone: String,
    address: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,

    // Employment Details
    employeeId: String,
    department: String,
    hireDate: Date,
    dateOfBirth: Date,      // used for birthday reminders
    contractEndDate: Date,  // used for contract expiry alerts
    employmentStatus: {
      type: String,
      enum: ['Active', 'Inactive', 'Terminated', 'On Leave'],
      default: 'Active'
    },
    workType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Intern'],
      default: 'Full-time'
    },
    salary: Number,
    hourlyRate: Number,

    // Skills and Certifications
    skills: [skillSchema],
    certifications: [{
      name: String,
      issuer: String,
      dateIssued: Date,
      expiryDate: Date,
      certificateNumber: String,
      verified: Boolean
    }],

    // Emergency Contacts
    emergencyContacts: [{
      name: String,
      relationship: String,
      phone: String,
      email: String,
      address: String,
      isPrimary: Boolean
    }],

    // Performance and Reviews
    performanceReviews: [{
      reviewDate: Date,
      reviewer: String,
      overallRating: Number,
      goals: [String],
      achievements: [String],
      areasForImprovement: [String],
      nextReviewDate: Date
    }],
    currentRating: Number,

    // Availability
    availabilityPreferences: [{
      dayOfWeek: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      startTime: String,
      endTime: String,
      available: Boolean
    }],
    isAvailable: Boolean,

    // Documents
    documents: [{
      name: String,
      type: {
        type: String,
        enum: ['Contract', 'ID Copy', 'Resume', 'Certificate', 'Other']
      },
      url: String,
      uploadDate: Date,
      expiryDate: Date
    }],

    // Metadata
    notes: String,

    // set once this employee accepts an invite and gets their own login, so they
    // can see just their shifts and clock in. this is what ties record to user.
    linkedUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    inviteTokenHash: { type: String, default: null },  // sha256 of the token we hand out
    inviteExpires: { type: Date, default: null },

    calendarToken: { type: String, default: null }
  },
  {
    timestamps: true,
  },
)

employeeSchema.index({ userId: 1 })
employeeSchema.index({ userId: 1, name: 1 })
employeeSchema.index({ linkedUserId: 1 })
employeeSchema.index({ calendarToken: 1 }, { sparse: true })

const EmployeeModel = model('Employee', employeeSchema)

module.exports = EmployeeModel
