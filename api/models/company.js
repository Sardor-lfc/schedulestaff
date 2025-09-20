const mongoose = require('mongoose')
const { Schema, model } = mongoose

const companySchema = new Schema({
  companyName: String,
  companyPhoto: String,
  companyCity: String,
  companyCountry: String,
  companyDate: String,
  companyCategory: String,
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
} , {
    timestamps: true,
  },)
const CompanyModel = model('Company', companySchema)

module.exports = CompanyModel
