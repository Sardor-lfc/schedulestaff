const mongoose = require('mongoose')
const { Schema, model } = mongoose

// where the work happens. clock in/out is checked against this, so no lat/lng
// means nobody can clock into this company.
const jobSiteSchema = new Schema({
  address: { type: String, default: '' },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  radiusMeters: { type: Number, default: 150 } // how far from the pin still counts as on site
}, { _id: false })

// one physical site. a company with two stores has two of these, and every
// shift points at one of them.
const locationSchema = new Schema({
  name: { type: String, required: true },
  address: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  radiusMeters: { type: Number, default: 150 }
})

const companySchema = new Schema({
  companyName: String,
  companyPhoto: String,
  companyCity: String,
  companyCountry: String,
  companyDate: String,
  companyCategory: String,
  jobSite: { type: jobSiteSchema, default: () => ({}) },
  locations: { type: [locationSchema], default: [] },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
} , {
    timestamps: true,
  },)
companySchema.index({ userId: 1 })
companySchema.index({ userId: 1, companyName: 1 })

const CompanyModel = model('Company', companySchema)

module.exports = CompanyModel
