const express = require('express')
const app = express()
const port = 4000
const bodyParser = require('body-parser')
const EmployeeModel = require('./models/employee')
const CompanyModel = require('./models/company')
const cors = require('cors')
const mongoose = require('mongoose')
//
const secret = 'dgdgdgrgdrgdrgddr'
const { ApolloServer } = require('apollo-server-express')
const PubSub = require('PubSub')
const messages = []
const cookieParser = require('cookie-parser')
//
const User = require('./models/User')
const jwt = require('jsonwebtoken')

//const bcrypt = require('bcryptjs')

//const salt = bcrypt.getSaltSync(10)
app.use(express.static('client'))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser())

app.use(cors({ credentials: true, origin: 'http://localhost:3000' }))
app.use(express.json())

mongoose.connect('mongodb://localhost:27017/EmployeeDB')
app.get('/test', function (req, res) {
  res.json('Hello World')
})
// Authentication

app.post('/register', async function (req, res) {
  const { username, password } = req.body
  try {
    const userDoc = await User.create({
      username,
      password,
      //bcrypt.hashSync(password, salt)
    })
    res.json(userDoc)
  } catch (err) {
    res.status(400).json(err) // Use 'err' instead of 'e'
  }
})

//Login
app.post('/login', async function (req, res) {
  const { username, password } = req.body

  const userDoc = await User.findOne({
    username,
  })
  const passOk = (password, userDoc.password)
  if (passOk) {
    jwt.sign({ username, id: userDoc._id }, secret, {}, (err, token) => {
      if (err) throw err
      res.cookie('token', token).json('ok')
    })
  } else {
    res.status(404).json('Wrong password')
  }
})
app.get('/profile', (req, res) => {
  const { token } = req.cookies
  jwt.verify(token, secret, {}, (err, info) => {
    if (err) throw err
    res.json(info)
  })
})
app.post('/logout', (req, res) => {
  res.cookie('token', '').json('ok')
})
//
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
app.get('/company', async (req, res) => {
  res.json(await CompanyModel.find())
})
app.delete('/company', async (req, res) => {
  const { companyId } = req.body

  try {
    await CompanyModel.deleteOne({ id: companyId })
    res.status(200).json({ message: 'Company deleted successfully' })
  } catch (err) {
    console.log(err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
})
//
//
app.put('/post', async (req, res) => {
  const {
    companyName,
    companyPhoto,
    companyCity,
    companyCountry,
    companyDate,
    companyCategory,
  } = req.body
  //

  //
  const CompanyDoc = await CompanyModel.create({
    companyName,
    companyPhoto,
    companyCity,
    companyCountry,
    companyDate,
    companyCategory,
  })
})
//
//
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
app.get('/employees/', async (req, res) => {
  res.json(await EmployeeModel.find())
})

app.delete('/employees/', async (req, res) => {
  const { employeeId } = req.params //

  try {
    await EmployeeModel.deleteOne({ id: employeeId })
    res.status(200).json({ message: 'Employees deleted successfully' })
  } catch (err) {
    console.log(err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
})
//
//
//
//
//
//
const typeDefs = `
  type Message {
    id: ID!
    user: String!
    content: String!
  }

  type Query {
    messages: [Message!]
  }
  type Mutation {
postMessage(user: String!, content: String!): ID!
  }
  type Subscription {
    messages: [Message!]
  }
`

const subscribers = []
const onMessagesUpdate = (fn) => subscribers.push(fn)
const resolvers = {
  Query: {
    messages: () => messages,
  },
  Mutation: {
    postMessage: (parent, { user, content }) => {
      const id = messages.length
      messages.push({
        id,
        user,
        content,
      })
      subscribers.forEach((fn) => fn())
      return id
    },
  },
  Subscription: {
    messages: {
      subscribe: (parent, args, { pubsub }) => {
        const channel = Math.random().toString(36).slice(2, 15)
        onMessagesUpdate(() => pubsub.publish(channel, { messages }))
        setTimeout(() => pubsub.publish(channel, { messages }), 0)
        return pubsub.asyncIterator(channel)
      },
    },
  },
}
const pubsub = new PubSub()
// Move this line after defining ApolloServer

//
//
//
//
//
async function startServer() {
  server = new ApolloServer({ typeDefs, resolvers, context: { pubsub } })
  await server.start()
  server.applyMiddleware({ app })
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`)
    console.log(
      `GraphQL server is running at http://localhost:${port}${server.graphqlPath}`,
    )
  })
}
startServer()
//const httpserver = http.createServer(app)

app.get('/rest', function (req, res) {
  res.json({ data: 'api working' })
})
