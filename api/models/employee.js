const mongoose = require('mongoose')
const { Schema, model } = mongoose

const employeeSchema = new Schema({
  name: String,
  position: String,
  company: String,
  gender: String,
  email: String,
})
const EmployeeModel = model('Employee', employeeSchema)

module.exports = EmployeeModel
