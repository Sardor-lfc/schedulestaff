const mongoose = require('mongoose')
const { Schema, model } = mongoose

const companySchema = new Schema({
  companyName: { type: 'string', required: true },
  companyPhoto: String,
  companyCity: { type: 'string', required: true },
  companyCountry: { type: 'string', required: true },
  companyDate: String,
  companyCategory: { type: 'string', required: true },
})
const CompanyModel = model('Company', companySchema)

module.exports = CompanyModel
