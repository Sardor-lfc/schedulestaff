const express = require('express')
const path = require("path")
const app = express()
const port = process.env.PORT || 4000
const bodyParser = require('body-parser')
const EmployeeModel = require('./models/employee')
const CompanyModel = require('./models/company')
const cors = require('cors')
const mongoose = require('mongoose')
const secret = 'dgdgdgrgdrgdrgddr'
const { ApolloServer } = require('apollo-server-express')
const { PubSub } = require('graphql-subscriptions');
const passport = require('passport');
const authRoutes = require('./routes/auth');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const LeaveModel = require('./models/leave');
require('dotenv').config();
const messages = [];
const cookieParser = require('cookie-parser');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv')
const multer = require('multer')
const uploadMiddleware = multer({ dest: 'uploads/' })
const fs = require('fs')
const bcrypt = require('bcryptjs')
const { Configuration, OpenAIApi } = require('openai');
const OpenAI = require('openai');
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('./config/email');

// Middlewares
app.use(express.static('client'))
app.set('view engine', 'ejs')
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      process.env.CLIENT_URL,
      'https://schedulestaff.vercel.app',
      'https://schedulestaff.onrender.com'
    ].filter(Boolean); // Remove any undefined values
    
    // Remove trailing slash from origin for comparison
    const normalizedOrigin = origin.replace(/\/$/, '');
    
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json())
app.use('/uploads', express.static(__dirname + '/uploads'));

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI;

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    family: 4 // Use IPv4, skip trying IPv6
  })
  .then(() => console.log('Database connected successfully')) 
  .catch((err) => {
    console.error('Database connection error:', err);
    console.log('Please ensure MongoDB is running and check your connection string');
    process.exit(1);
  });

// Test route
app.get('/test', function (req, res) {
  res.json('Hello World')
})

// Debug password route - FOR TESTING ONLY
app.post('/debug-password', async (req, res) => {
  const { username } = req.body;
  try {
    const user = await User.findOne({ username });
    if (user) {
      res.json({
        username: user.username,
        hasPassword: !!user.password,
        passwordLength: user.password ? user.password.length : 0,
        passwordStart: user.password ? user.password.substring(0, 10) + '...' : 'No password'
      });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
})

// Cleanup duplicate users - FOR TESTING ONLY
app.post('/cleanup-duplicates', async (req, res) => {
  const { username } = req.body;
  try {
    console.log(`Cleaning up duplicates for username: ${username}`);
    
    // Find all users with this username
    const users = await User.find({ username }).sort({ createdAt: -1 });
    console.log(`Found ${users.length} users with username: ${username}`);
    
    if (users.length > 1) {
      // Keep the most recent user, remove the rest
      const userToKeep = users[0];
      const usersToRemove = users.slice(1);
      
      console.log(`Keeping user: ${userToKeep._id} (created: ${userToKeep.createdAt})`);
      
      for (let user of usersToRemove) {
        console.log(`Removing duplicate user: ${user._id} (created: ${user.createdAt})`);
        await User.findByIdAndDelete(user._id);
      }
      
      res.json({ 
        message: `Cleaned up ${usersToRemove.length} duplicate users`,
        keptUser: {
          id: userToKeep._id,
          username: userToKeep.username,
          createdAt: userToKeep.createdAt,
          passwordHash: userToKeep.password?.substring(0, 20) + '...'
        }
      });
    } else {
      res.json({ message: 'No duplicate users found' });
    }
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
})

// Authentication
const _dirname = path.dirname("")
const buildPath = path.join(_dirname  , "../client/build");

app.use(express.static(buildPath))


// Registration
app.post('/register', async (req, res) => {
  const { firstName, lastName, fullName, email, phone, bio, username, password, authProvider } = req.body;

  if (!firstName || !lastName || !email || !username || !password || !authProvider) {
    return res.status(400).json({ message: 'Required fields are missing' });
  }

  // Trim whitespace from password
  const trimmedPassword = password.trim();

  try {
    console.log('Registration attempt for email:', email);

    // Check if user already exists by email or username
    const existingUser = await User.findOne({
      $or: [
        { email: email },
        { username: username }
      ]
    });

    if (existingUser) {
      console.log('User already exists with email or username:', email, username);
      return res.status(400).json({ message: 'User with this email or username already exists' });
    }

    console.log('Raw password during registration:', password);
    console.log('Trimmed password during registration:', trimmedPassword);
    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);
    console.log('Hashed password during registration:', hashedPassword);

    const userDoc = await User.create({
      firstName,
      lastName,
      fullName,
      email,
      phone: phone || '',
      bio: bio || '',
      username,
      password: hashedPassword,
      authProvider
    });

    console.log('User created successfully:', email);
    console.log('Password stored in database:', userDoc.password);

    const token = jwt.sign({
      username: userDoc.username,
      email: userDoc.email,
      firstName: userDoc.firstName,
      lastName: userDoc.lastName,
      fullName: userDoc.fullName,
      id: userDoc._id
    }, secret);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }).json({
      id: userDoc._id,
      username: userDoc.username,
      email: userDoc.email,
      firstName: userDoc.firstName,
      lastName: userDoc.lastName,
      fullName: userDoc.fullName,
      phone: userDoc.phone,
      bio: userDoc.bio
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      res.status(400).json({ message: `User with this ${field} already exists` });
    } else {
      res.status(400).json({ message: 'User registration failed', error: err.message });
    }
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // Trim whitespace from password
  const trimmedPassword = password.trim();

  try {
    console.log('Login attempt for username/email:', username);

    // Find user by email or username
    const userDoc = await User.findOne({
      $or: [
        { email: username },
        { username: username }
      ]
    });

    if (!userDoc) {
      console.log('User not found:', username);
      return res.status(404).json('User not found or Wrong password');
    }

    console.log('User found, checking password for:', username);
    console.log('Raw password during login:', password);
    console.log('Trimmed password during login:', trimmedPassword);
    console.log('Stored hashed password from database:', userDoc.password);

    // Test bcrypt comparison with a fresh hash
    const testHash = await bcrypt.hash(trimmedPassword, 10);
    const testComparison = await bcrypt.compare(trimmedPassword, testHash);
    console.log('Test hash comparison (should be true):', testComparison);

    const passOk = await bcrypt.compare(trimmedPassword, userDoc.password);
    console.log('Password comparison result:', passOk);

    if (passOk) {
      console.log('Password correct, logging in user:', username);
      const token = jwt.sign({
        username: userDoc.username,
        email: userDoc.email,
        firstName: userDoc.firstName,
        lastName: userDoc.lastName,
        fullName: userDoc.fullName,
        phone: userDoc.phone,
        bio: userDoc.bio,
        id: userDoc._id
      }, secret);

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      }).json({
        id: userDoc._id,
        username: userDoc.username,
        email: userDoc.email,
        firstName: userDoc.firstName,
        lastName: userDoc.lastName,
        fullName: userDoc.fullName,
        phone: userDoc.phone,
        bio: userDoc.bio
      });
    } else {
      console.log('Password incorrect for user:', username);
      res.status(401).json('User not found or Wrong password');
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json('Login failed');
  }
});

// Profile route - Get current user profile
app.get('/profile', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, secret);

    // Fetch fresh user data from database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      bio: user.bio,
      profilePicture: user.profilePicture
    });
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Logout
app.post('/logout', (req, res) => {
  res.clearCookie('token').json({ message: 'Logout successful' });
});

// Forgot Password
app.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    // Find user by email or username
    const user = await User.findOne({
      $or: [
        { email: email },
        { username: email }
      ]
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If an account with that email exists, we have sent a password reset link.' });
    }

    // Check if user has an email address
    if (!user.email && user.username !== email) {
      return res.status(400).json({ 
        message: 'No email address associated with this account. Please contact support.' 
      });
    }

    // Don't allow password reset for OAuth users
    if (user.authProvider !== 'local') {
      return res.status(400).json({ 
        message: 'Password reset is not available for social login accounts. Please use your social login provider.' 
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token to user
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    // Send email to user's email address
    const emailToSend = user.email || email; // Use user's email or the provided email
    const emailResult = await sendPasswordResetEmail(emailToSend, resetToken, user.fullName);
    
    if (emailResult.success) {
      res.json({ message: 'If an account with that email exists, we have sent a password reset link.' });
    } else {
      console.error('Failed to send email:', emailResult.error);
      res.status(500).json({ message: 'Failed to send reset email. Please try again later.' });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Reset Password
app.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  try {
    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Profile update route
app.put('/profile', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    const { firstName, lastName, email, phone, bio, currentPassword, newPassword } = req.body;

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check current password if provided and user wants to change password
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set new password' });
      }
      if (!(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }
    }

    // Update user details
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (firstName || lastName) {
      user.fullName = `${user.firstName} ${user.lastName}`;
    }
    if (email) {
      // Check if email is already taken by another user
      const existingEmailUser = await User.findOne({ email: email, _id: { $ne: user._id } });
      if (existingEmailUser) {
        return res.status(400).json({ error: 'Email is already taken by another user' });
      }
      user.email = email;
    }
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;

    if (newPassword) {
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    // Return updated user data
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      bio: user.bio
    });
  } catch (err) {
    console.error('Profile update error:', err);
    if (err.name === 'JsonWebTokenError') {
      res.clearCookie('token');
      return res.status(401).json({ error: 'Invalid token' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Company routes
app.post('/companyshow', uploadMiddleware.single('file'), async (req, res) => {
  const { originalname, path } = req.file;
  const parts = originalname.split('.');
  const ext = parts[parts.length - 1];
  const newPath = `${path}.${ext}`;
  fs.renameSync(path, newPath);

  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;
 
  try {
    const companyDoc = await CompanyModel.create({
      companyName,
      companyPhoto: newPath,
      companyCity,
      companyCountry,
      companyDate,
      companyCategory,
    });
    res.status(200).json({ message: 'Company created successfully', company: companyDoc });
  } catch (err) {
    console.error('Error creating company:', err);
    res.status(500).json({ message: 'Failed to create company', error: err });
  }
});

// Route to get companies
app.get('/companyshow', async (req, res) => {
  try {
    const companies = await CompanyModel.find();
    res.status(200).json(companies);
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({ message: 'Failed to fetch companies', error: err });
  }
});

app.delete('/companyshow/:id', async (req, res) => {
  const companyId = req.params.id;

  try {
    const company = await CompanyModel.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (company.companyPhoto && fs.existsSync(company.companyPhoto)) {
      fs.unlinkSync(company.companyPhoto);
    }

    await CompanyModel.deleteOne({ _id: companyId });
    res.status(200).json({ message: 'Company deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.put('/companyshow/:id', uploadMiddleware.single('file'), async (req, res) => {
  const companyId = req.params.id;
  const { companyName, companyCity, companyCountry, companyDate, companyCategory } = req.body;
  let newPath = null;

  if (req.file) {
    const { originalname, path } = req.file;
    const parts = originalname.split('.');
    const ext = parts[parts.length - 1];
    newPath = `${path}.${ext}`;
    fs.renameSync(path, newPath);
  }

  try {
    const updateFields = {
      companyName,
      companyCity,
      companyCountry,
      companyDate,
      companyCategory,
    };

    if (newPath) {
      updateFields.companyPhoto = newPath;
    }

    const updatedCompany = await CompanyModel.findByIdAndUpdate(companyId, updateFields, { new: true });
    if (!updatedCompany) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.status(200).json({ message: 'Company updated successfully', company: updatedCompany });
  } catch (err) {
    console.error('Error updating company:', err);
    res.status(500).json({ message: 'Failed to update company', error: err });
  }
});

// Employee routes
app.post('/employees', uploadMiddleware.single('file'), async (req, res) => {
  const { originalname, path } = req.file;
  const parts = originalname.split('.');
  const ext = parts[parts.length - 1];
  const newPath = `${path}.${ext}`;
  fs.renameSync(path, newPath);

  const { name, position, company, gender, email } = req.body;

  try {
    const EmployeeDoc = await EmployeeModel.create({
      name,
      position,
      company,
      gender,
      email,
      picture: newPath,
    });
    res.json(EmployeeDoc);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create Employee' });
  }
});

app.get('/employees', async (req, res) => {
  res.json(await EmployeeModel.find())
})

app.delete('/employees/:employeeId', async (req, res) => {
  const { employeeId } = req.params

  try {
    await EmployeeModel.deleteOne({ _id: employeeId })
    res.status(200).json({ message: 'Employee deleted successfully' })
  } catch (err) {
    console.log(err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
})

app.put('/employees/:employeeId', uploadMiddleware.single('file'), async (req, res) => {
  const { employeeId } = req.params;
  const { name, position, company, gender, email } = req.body;
  
  try {
    let updateData = { name, position, company, gender, email };

    // Handle file upload if present
    if (req.file) {
      const { originalname, path } = req.file;
      const parts = originalname.split('.');
      const ext = parts[parts.length - 1];
      const newPath = `${path}.${ext}`;
      fs.renameSync(path, newPath);
      updateData.picture = newPath;

      // Delete old picture if exists
      const oldEmployee = await EmployeeModel.findById(employeeId);
      if (oldEmployee?.picture && fs.existsSync(oldEmployee.picture)) {
        fs.unlinkSync(oldEmployee.picture);
      }
    }

    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      employeeId,
      updateData,
      { new: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.status(200).json(updatedEmployee);
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GraphQL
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

async function startServer() {
  const server = new ApolloServer({ typeDefs, resolvers, context: { pubsub } })
  await server.start()
  server.applyMiddleware({ app })
  
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`)
    console.log(`GraphQL server is running at http://localhost:${port}${server.graphqlPath}`)
  })
}

startServer().catch(err => {
  console.error('Failed to start server:', err)
})

app.get('/rest', function (req, res) {
  res.json({ data: 'API working' })
})

// Remove this as it's not needed for an Express server
// export default function handler(req, res) {
//     res.status(200).json({ message: "Hello from the users API!" });
// }

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    sameSite: 'lax'
  },
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    ttl: 30 * 24 * 60 * 60
  })
}));

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

app.use(passport.initialize());
app.use('/auth', authRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something broke!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.get('/leave', async (req, res) => {
  try {
    const leaves = await LeaveModel.find();
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave records' });
  }
});

app.post('/leave', async (req, res) => {
  try {
    const { employeeId, startDate, endDate, type, description } = req.body;
    const leave = await LeaveModel.create({
      employeeId,
      startDate,
      endDate,
      type,
      description,
    });
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create leave request' });
  }
});

app.put('/leave/allowance/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { annualAllowance } = req.body;
    
    let leave = await LeaveModel.findOne({ employeeId });
    
    if (leave) {
      leave.annualAllowance = annualAllowance;
      await leave.save();
    } else {
      leave = await LeaveModel.create({
        employeeId,
        annualAllowance,
        usedDays: 0
      });
    }
    
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update allowance' });
  }
});

// Delete account route
app.delete('/auth/delete', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    await User.findByIdAndDelete(decoded.id); // Delete user by ID
    res.clearCookie('token').json({ message: 'Account deleted successfully' });
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid token' });
  }
});

app.post('/auth/guest', async (req, res) => {
  try {
    const guestUser = await User.create({
      username: `guest_${Date.now()}`, // Unique username for guest
      fullName: 'Guest User',
      authProvider: 'guest',
      guestExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Set expiration to 24 hours
    });
    const token = jwt.sign({ username: guestUser.username, fullName: guestUser.fullName, id: guestUser._id }, secret);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }).json({ id: guestUser._id, username: guestUser.username, fullName: guestUser.fullName });
  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({ message: 'Failed to login as guest', error: error.message });
  }
});

// Update OpenAI configuration
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Update AI chat endpoint
app.post('/ai/chat', async (req, res) => {
  const { messages } = req.body;

  try {
    // Define system prompt
    const systemPrompt = `You are an AI assistant for an employee management system. You can help with:
    - Scheduling employee shifts
    - Booking time off
    - Managing employee details
    - Answering HR questions

    When booking shifts, use the following format:
    BOOK_SHIFT(employeeName|date|startTime|endTime|email)

    When booking leave, use the following format:
    BOOK_LEAVE(employeeName|startDate|endDate|type|description)

    Always respond in a professional and helpful manner.`;

    const chatCompletion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
    });

    const response = chatCompletion.choices[0].message.content;

    // Parse the response for actionable commands
    if (response.includes('BOOK_LEAVE')) {
      try {
        // Extract details and create leave request
        const [employeeName, startDate, endDate, type, description] = response
          .match(/BOOK_LEAVE\((.*?)\)/)[1]
          .split('|');

        // Find the employee by name
        const employee = await EmployeeModel.findOne({ name: { $regex: new RegExp(employeeName, 'i') } });

        if (!employee) {
          return res.json({ message: `Employee ${employeeName} not found. Please check the name and try again.` });
        }

        // Calculate used days
        const start = new Date(startDate);
        const end = new Date(endDate);
        const usedDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        // Create leave request
        const leave = await LeaveModel.create({
          employeeId: employee._id,
          startDate: start,
          endDate: end,
          type: type || 'vacation',
          description: description || '',
          usedDays
        });

        // Update existing leave record or create new one
        const existingLeave = await LeaveModel.findOne({ employeeId: employee._id });
        if (existingLeave) {
          existingLeave.usedDays += usedDays;
          await existingLeave.save();
        }

        console.log('Leave booked:', leave); // Add this for debugging

        return res.json({ 
          message: `Leave booked successfully for ${employeeName} from ${startDate} to ${endDate}. ${usedDays} days have been deducted from their allowance.` 
        });
      } catch (error) {
        console.error('Leave booking error:', error);
        return res.json({ message: 'Error booking leave. Please try again with a valid date format (YYYY-MM-DD).' });
      }
    }

    if (response.includes('BOOK_SHIFT')) {
      try {
        const [employeeName, date, startTime, endTime, email] = response
          .match(/BOOK_SHIFT\((.*?)\)/)[1]
          .split('|');

        const employee = await EmployeeModel.findOne({ 
          name: { $regex: new RegExp(employeeName, 'i') } 
        });

        if (!employee) {
          return res.json({ 
            message: `Employee ${employeeName} not found. Please check the name and try again.` 
          });
        }

        // Create shift event
        const shiftEvent = {
          title: employeeName,
          time: startTime,
          timeEnd: endTime,
          day: new Date(date).valueOf(),
          date: date,
          id: Date.now(),
          email: email || employee.email,
          company: employee.company
        };

        // Store in localStorage through frontend
        return res.json({ 
          message: `Shift booked successfully for ${employeeName} on ${date} from ${startTime} to ${endTime}.`,
          shiftEvent
        });
      } catch (error) {
        console.error('Shift booking error:', error);
        return res.json({ 
          message: 'Error booking shift. Please try again with the correct format.' 
        });
      }
    }

    res.json({ message: response });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'AI processing failed' });
  }
});

// Add this route to check leave records
app.get('/debug/leave', async (req, res) => {
  try {
    const leaves = await LeaveModel.find().populate('employeeId');
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave records' });
  }
});

// Add this with the other leave routes
app.delete('/leave/:leaveId', async (req, res) => {
  try {
    const { leaveId } = req.params;
    await LeaveModel.findByIdAndDelete(leaveId);
    res.json({ message: 'Leave record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete leave record' });
  }
});

// Test email configuration route (for development only)
app.post('/test-email', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Test email endpoint disabled in production' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const emailResult = await sendPasswordResetEmail(email, 'test-token-123', 'Test User');
    res.json({ 
      success: emailResult.success, 
      message: emailResult.success ? 'Test email sent successfully!' : 'Failed to send test email',
      previewUrl: emailResult.previewUrl,
      error: emailResult.error
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send test email', details: error.message });
  }
});
