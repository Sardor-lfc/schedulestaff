const express = require('express')
const app = express()
const port = 4000
const bodyParser = require('body-parser')
const EmployeeModel = require('./models/employee')
const CompanyModel = require('./models/company')
const cors = require('cors')
const mongoose = require('mongoose')
app.use(express.static('client'))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))

app.use(cors())
app.use(express.json())

mongoose.connect('mongodb://localhost:27017/EmployeeDB')
app.get('/', function (req, res) {
  res.json('Hi')
})

app.post('/employee', async (req, res) => {
  const { name, position, company, gender, email } = req.body

  const EmployeeDoc = await EmployeeModel.create({
    name,
    position,
    company,
    gender,
    email,
  })
  res.json({ message: 'Sardor test is ok', employee: EmployeeDoc })

  console.log(EmployeeDoc)
})
app.post('/company', async (req, res) => {
  const {
    companyName,
    companyPhoto,
    companyCity,
    companyCountry,
    companyDate,
    companyCategory,
  } = req.body

  const CompanyDoc = await CompanyModel.create({
    companyName,
    companyPhoto,
    companyCity,
    companyCountry,
    companyDate,
    companyCategory,
  })
  res.json({ message: 'Sardor test is ok', companies: CompanyDoc })

  console.log(CompanyDoc)
})

app.get('/employees/', async (req, res) => {
  res.json(await EmployeeModel.find())
})
app.get('/company/', async (req, res) => {
  res.json(await CompanyModel.find())
})
app.get('/company/:companyId', async (req, res) => {
  const companyId = req.params.companyId
  const result = await CompanyModel.deleteOne({ _id: companyId })
  res.json(result)
})

//
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
