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
const sessionConfig = require('./config/session');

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

// Import services
const { createApolloServer } = require('./services/graphql');

const app = express();

// Connect to database
connectDatabase();

// Middleware setup
app.use(express.static('client'));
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

// Static files
const _dirname = path.dirname('');
const buildPath = path.join(_dirname, '../client/build');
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

// Debug and test routes (conditionally loaded)
if (NODE_ENV !== 'production') {
  app.use('/', debugRoutes);
}

// GraphQL setup
async function startServer() {
  try {
    const apolloServer = createApolloServer();
    await apolloServer.start();
    apolloServer.applyMiddleware({ app });

    // Error handling middleware (must be last)
    app.use(notFound);
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`GraphQL server is running at http://localhost:${PORT}${apolloServer.graphqlPath}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Add a test route to verify server is working (before starting server)
app.get('/test', (req, res) => {
  res.json({
    message: 'Server is working!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

if (process.env.NODE_ENV !== 'production') {
  console.log('Test route available at /test');
}

// Start the server
startServer();