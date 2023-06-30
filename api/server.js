const express = require('express')
const mongoose = require('mongoose')
const app = express()
const port = 3000
const bodyParser = require('body-parser')
const path = require('path')
const cors = require('cors')
const router = express.Router()
mongoose
  .connect('mongodb://localhost/ScheduleStaffDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Connected to MongoDB')
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error)
  })

app.use(express.static('client '))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))
app.use(express.static('client'))
app.use(cors({ credentials: true, origin: 'http://localhost:3000' }))
//app.get('*', (req, res) => {
//  res.sendFile(path.join(__dirname, 'client ', 'App.tsx'))
//})
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
})
const User = mongoose.model('users', UserSchema)
User.createIndexes()
app.get('/', (req, res) => {
  res.send('Hi')
})

router.post('/EmployeeForm', async (req, res) => {
  try {
    const user = new User(req.body)
    let result = await user.save()
    result = result.toObject()
    console.log(req.body.name)
    if (result) {
      delete result.password
      resp.send(req.body)
      console.log(result)
    } else {
      console.log('User already register')
    }
  } catch (e) {
    resp.send('Something Went Wrong')
  }
})
//
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
