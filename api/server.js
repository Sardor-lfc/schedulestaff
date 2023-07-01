const express = require('express')
const app = express()
const port = 4000
//const bodyParser = require('body-parser')
const employees = require('./models/employee')
const cors = require('cors')
const mongoose = require('mongoose')
app.use(express.static('client '))
app.set('view engine', 'ejs')
//app.use(bodyParser.urlencoded({ extended: true }))

app.use(cors())
app.use(express.json())
//

mongoose.connect(
  'mongodb+srv://Staff:Egbo5HZ6Gixcdt44@atlascluster.sztafwz.mongodb.net/?retryWrites=true&w=majority',
)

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
  res.json('Sardor test is ok')
  res.json(EmployeeDoc)
  console.log(EmployeeDoc)
})
//
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
//Egbo5HZ6Gixcdt44
//mongodb+srv://Staff:Egbo5HZ6Gixcdt44@atlascluster.sztafwz.mongodb.net/?retryWrites=true&w=majority
