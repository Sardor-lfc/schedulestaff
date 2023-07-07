const express = require('express')
const app = express()
const port = 4000
const bodyParser = require('body-parser')
const employees = require('./models/employee')
const cors = require('cors')
const mongoose = require('mongoose')
app.use(express.static('client'))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))

app.use(cors())
app.use(express.json())
//

mongoose.connect(
  'mongodb://localhost:27017/EmployeeDB',
  //'mongodb+srv://sardorrakhmonkuloff:aBT3YiQuZGnPOQsy@cluster0.djd8mss.mongodb.net/?retryWrites=true&w=majority',
)
app.get('/', function (req, res) {
  res.json('Hi')
})
//

//
app.post('/employee', async (req, res) => {
  const { name, position, company, gender, email } = req.body

  const EmployeeDoc = await employees.create({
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

//app.get('/employee', async (req, res) => {
//  const employees = await EmployeeModel.find()
//  res.json(employees)
//})

//
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
//Egbo5HZ6Gixcdt44
//mongodb+srv://Staff:Egbo5HZ6Gixcdt44@atlascluster.sztafwz.mongodb.net/?retryWrites=true&w=majority
