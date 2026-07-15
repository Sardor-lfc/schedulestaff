// Suppress specific deprecation warning for util._extend from legacy dependencies
process.emitWarning = (warning, type, code) => {
  if (code !== 'DEP0060') {
    console.warn(warning);
  }
};

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');

// Import configurations
const { PORT, NODE_ENV, SESSION_SECRET, MONGODB_URI } = require('./config/constants');
const corsConfig = require('./config/cors');
const { connectDatabase } = require('./config/database');
// session config is built inline below

// Import middleware
const { errorHandler, notFound } = require('./middleware/error');
const passport = require('./middleware/passport');

// Import routes
const userAuthRoutes = require('./routes/userAuth');
const userProfileRoutes = require('./routes/userProfile');
const companyRoutes = require('./routes/company');
const employeeRoutes = require('./routes/employee');
const leaveRoutes = require('./routes/leave');
const aiRoutes = require('./routes/ai');
const debugRoutes = require('./routes/debug');
const authRoutes = require('./routes/auth');
const shiftRoutes = require('./routes/shift');
const shiftTemplateRoutes = require('./routes/shiftTemplate');
const dashboardRoutes = require('./routes/dashboard');
const smsRoutes = require('./routes/sms');
const availabilityRequestRoutes = require('./routes/availabilityRequests');
const swapRoutes = require('./routes/swap');
const timeLogRoutes = require('./routes/timeLog');
const timesheetRoutes = require('./routes/timesheets');
const auditRoutes = require('./routes/audit');
const salaryHistoryRoutes = require('./routes/salaryHistory');
const promotionRoutes = require('./routes/promotion');
const attendanceRoutes = require('./routes/attendance');
const notificationRoutes = require('./routes/notifications');
const budgetRoutes = require('./routes/budget');
const onboardingRoutes = require('./routes/onboarding');
const performanceRoutes = require('./routes/performance');
const meRoutes = require('./routes/me');

const app = express();

// Connect to database
connectDatabase();

// middleware setup
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(corsConfig);
app.use('/uploads', express.static(__dirname + '/uploads'));

// Session configuration
const sessionStore = MongoStore.create({
  mongoUrl: MONGODB_URI,
  ttl: 30 * 24 * 60 * 60, // 30 days
  touchAfter: 24 * 3600, // Only update session once per 24 hours (unless data changes)
  autoRemove: 'native', // Let MongoDB handle expiration
  crypto: {
    secret: SESSION_SECRET
  }
});

// Handle session store errors
sessionStore.on('error', (error) => {
  console.error('Session store error:', error);
});

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: false, // Don't reset cookie expiration on every request
  cookie: {
    secure: NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    sameSite: 'lax'
  },
  store: sessionStore
}));

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

// serve the React build folder in production
const buildPath = path.join(__dirname, '../client/build');
app.use(express.static(buildPath));

app.use('/auth', authRoutes);
app.use('/', userAuthRoutes);
app.use('/', userProfileRoutes);
app.use('/', companyRoutes);
app.use('/employees', employeeRoutes);
app.use('/leave', leaveRoutes);
app.use('/ai', aiRoutes);
app.use('/shifts', shiftRoutes);
app.use('/shift-templates', shiftTemplateRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/sms', smsRoutes);
app.use('/availability-requests', availabilityRequestRoutes);
app.use('/swaps', swapRoutes);
app.use('/time-logs', timeLogRoutes);
app.use('/timesheets', timesheetRoutes);
app.use('/audit', auditRoutes);
app.use('/salary-history', salaryHistoryRoutes);
app.use('/promotions', promotionRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/notifications', notificationRoutes);
app.use('/budgets', budgetRoutes);
app.use('/onboarding', onboardingRoutes);
app.use('/performance', performanceRoutes);
app.use('/me', meRoutes);

// Debug and test routes (conditionally loaded)
if (NODE_ENV !== 'production') {
  app.use('/', debugRoutes);
}

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Start tRPC servers for real-time chat
try {
  const { startTRPCServers } = require('./trpcServer');
  startTRPCServers();
} catch (error) {
  console.error('Failed to start tRPC servers:', error);
}

// Background notification jobs (shift reminders + daily digest)
if (NODE_ENV !== 'test') {
  try {
    const { startNotificationJobs } = require('./jobs/scheduler');
    startNotificationJobs();
  } catch (error) {
    console.error('Failed to start notification jobs:', error);
  }
}