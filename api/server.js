const express = require('express')
const mongoose = require('mongoose')
const app = express()
const port = 10000
const bodyParser = require('body-parser')
const path = require('path')

let posts = []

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
const postSchema = {
  title: String,

  content: String,
}
const Post = mongoose.model('Post', postSchema)
app.use(express.static('client '))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))
app.use(express.static('client'))
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client ', 'index.html'))
})

app.get('/', (req, res) => {
  res.send('Server is running!')
})
//

app.post('/EmployeeForm', function (req, res) {
  //  const post = new Post({
  //    title: req.body.fullName,
  //  })
  //
  //  post.save(function (err) {
  //    if (!err) {
  //      res.redirect('/')
  //    }
  //  })
  console.log(req.body.fullName)
})

//
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
