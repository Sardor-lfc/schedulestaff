// Suppress specific deprecation warning for util._extend from legacy dependencies
process.emitWarning = (warning, type, code) => {
  if (code !== 'DEP0060') {
    console.warn(warning);
  }
};

const express = require('express');
const path = require('path');
const helmet = require('helmet');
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
const { verifyOrigin } = require('./middleware/csrf');
const { generalLimiter } = require('./middleware/rateLimit');
const passport = require('./middleware/passport');
const { authenticateToken } = require('./middleware/auth');
const { requireCapability } = require('./middleware/rbac');
const cache = require('./services/cache');

// Import routes
const userAuthRoutes = require('./routes/userAuth');
const userProfileRoutes = require('./routes/userProfile');
const companyRoutes = require('./routes/company');
const employeeRoutes = require('./routes/employee');
const leaveRoutes = require('./routes/leave');
const aiRoutes = require('./routes/ai');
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
const forecastRoutes = require('./routes/forecast');
const riskRoutes = require('./routes/risk');
const calendarRoutes = require('./routes/calendar');
const coverageRoutes = require('./routes/coverage');
const replanRoutes = require('./routes/replan');

const app = express();
const isProduction = NODE_ENV === 'production';

// Connect to database
connectDatabase();

// one proxy in front of us in production. without this req.ip is the proxy and
// secure cookies never get set. don't raise it, a client can forge the rest.
app.set('trust proxy', isProduction ? 1 : false);

// middleware setup
app.set('view engine', 'ejs');
app.disable('x-powered-by');

// we serve json and the react build, so the CSP has to allow the bundle's own
// inline styles and nothing from anywhere else
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      // CRA and MUI add styles at runtime, so inline styles have to stay
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'", 'https:', 'wss:', 'ws:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"], // clickjacking, the CSP version of X-Frame-Options
      upgradeInsecureRequests: isProduction ? [] : null
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: false },
  // helmet defaults this to SAMEORIGIN, but nothing here should be framed at all
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  // require-corp would break google fonts and the S3 images
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-site' }
}));

// no helmet helper for this one. geolocation is the clock-in geofence.
app.use((req, res, next) => {
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(self), camera=(), microphone=(), payment=(), usb=()'
  );
  next();
});

// cap the body, or a big enough form eats memory before we ever look at it
app.use(express.urlencoded({ extended: true, limit: '100kb', parameterLimit: 200 }));
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use(corsConfig);
app.use(generalLimiter);
app.use(verifyOrigin);

// company logos. never let the browser guess the type, an "image" that's really
// HTML would run as script on our own origin, so hand them over as downloads.
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  dotfiles: 'deny',
  index: false,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'attachment');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
}));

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
  name: 'sid', // the default connect.sid tells everyone what we're running

  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: false, // Don't reset cookie expiration on every request
  cookie: {
    secure: isProduction,
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    sameSite: 'lax',
    path: '/'
  },
  store: sessionStore
}));

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

// serve the React build folder in production
const buildPath = path.join(__dirname, '../client/build');
app.use(express.static(buildPath, {
  maxAge: '1y',
  immutable: true,
  index: false,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-store');
    }
  }
}));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/health/cache', authenticateToken, requireCapability('hr.access'), async (req, res) => {
  res.json(await cache.stats());
});

app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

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
app.use('/forecast', forecastRoutes);
app.use('/risk', riskRoutes);
app.use('/calendar', calendarRoutes);
app.use('/coverage', coverageRoutes);
app.use('/replan', replanRoutes);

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