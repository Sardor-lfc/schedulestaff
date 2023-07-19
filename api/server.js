const express = require('express')
const app = express()
const port = 4000
const bodyParser = require('body-parser')
const EmployeeModel = require('./models/employee')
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
//
app.delete('/employee', async (req, res) => {
  try {
    const deleteData = await EmployeeModel.findByIdAndDelete(req.body)
    res.json(deleteData)
  } catch (err) {
    res
      .status(404)
      .send({ message: 'Failed to delete data', employee: EmployeeDoc })
  }
})
app.get('/employees/', async (req, res) => {
  res.json(await EmployeeModel.find())
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
