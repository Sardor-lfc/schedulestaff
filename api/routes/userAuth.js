const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { JWT_SECRET, NODE_ENV } = require('../config/constants');
const { sendPasswordResetEmail } = require('../config/email');
const { findByInvite } = require('../services/employeeAccess');
const { authLimiter } = require('../middleware/rateLimit');
const { checkPassword } = require('../utils/password');
const { forgetIdentity } = require('../middleware/auth');
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');

const router = createRouter();

// hash the reset token before saving so a db leak cant be used to reset passwords
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// what someone can pick for themselves at signup. admin isn't here on purpose, its
// the only role with roles.manage, so promote one from the database instead.
const SELF_SIGNUP_ROLES = ['manager', 'employee'];

// wrong passwords allowed before the account is parked, and for how long
const MAX_FAILED_LOGINS = 8;
const LOCK_MINUTES = 15;

// clearCookie needs the same attributes the cookie was set with, minus the maxAge.
// leave that in and the browser gets a future expiry and keeps the cookie.
const clearCookieOpts = {
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
};

const loginCookieOpts = { ...clearCookieOpts, maxAge: 24 * 60 * 60 * 1000 };

const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'is required'),
  lastName: z.string().trim().min(1, 'is required'),
  fullName: z.string().trim().optional(),
  email: z.string().trim().email('is not a valid email'),
  phone: z.string().optional().default(''),
  bio: z.string().max(1000).optional().default(''),
  username: z.string().trim().min(1, 'is required'),
  password: z.string().min(1, 'is required'),
  authProvider: z.string(),
  role: z.string().optional()
});

const loginSchema = z.object({
  username: z.string().min(1, 'is required'),
  password: z.string().min(1, 'is required')
});

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'is required')
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'is required'),
  newPassword: z.string().min(1, 'is required')
});

const acceptInviteSchema = z.object({
  token: z.string().min(1, 'is required'),
  username: z.string().trim().min(1, 'is required'),
  password: z.string().min(1, 'is required')
});

// every route in here is worth guessing at, so they all get the tight limiter
router.use(authLimiter);

router.post('/register', validate(registerSchema), async (req, res) => {
  const { firstName, lastName, fullName, email, phone, bio, username, password, authProvider, role } = req.body;

  // local signups only. claiming 'google' here makes an account with no password.
  if (authProvider !== 'local') {
    throw new HttpError(400, 'Use the provider sign-in buttons for social accounts');
  }

  const requestedRole = SELF_SIGNUP_ROLES.includes(role) ? role : 'manager';
  const trimmedPassword = password.trim();

  const passwordError = checkPassword(trimmedPassword);
  if (passwordError) {
    throw new HttpError(400, passwordError);
  }

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    throw new HttpError(409, 'User with this email or username already exists');
  }

  const hashedPassword = await bcrypt.hash(trimmedPassword, 10);

  const userDoc = await User.create({
    firstName,
    lastName,
    fullName,
    email,
    phone,
    bio,
    username,
    password: hashedPassword,
    authProvider,
    role: requestedRole
  });

  const token = jwt.sign({
    username: userDoc.username,
    email: userDoc.email,
    firstName: userDoc.firstName,
    lastName: userDoc.lastName,
    fullName: userDoc.fullName,
    role: userDoc.role,
    id: userDoc._id
  }, JWT_SECRET, { expiresIn: '24h' });

  res.cookie('token', token, loginCookieOpts).status(201).json({
    id: userDoc._id,
    username: userDoc.username,
    email: userDoc.email,
    firstName: userDoc.firstName,
    lastName: userDoc.lastName,
    fullName: userDoc.fullName,
    phone: userDoc.phone,
    bio: userDoc.bio,
    role: userDoc.role
  });
});

// Login
// every failure returns the same 401, and we run the compare even with no user.
// a 404 or a fast reply would both give away which usernames are real.
const DUMMY_HASH = '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';

router.post('/login', validate(loginSchema), async (req, res) => {
  const { username, password } = req.body;
  const trimmedPassword = password.trim();

  // Find user by email or username
  const userDoc = await User.findOne({
    $or: [
      { email: username },
      { username: username }
    ]
  });

  if (userDoc && userDoc.lockUntil && userDoc.lockUntil > new Date()) {
    const minutes = Math.ceil((userDoc.lockUntil - Date.now()) / 60000);
    throw new HttpError(429, `Too many failed attempts. Try again in ${minutes} minute(s).`);
  }

  const passOk = await bcrypt.compare(trimmedPassword, (userDoc && userDoc.password) || DUMMY_HASH);

  if (!userDoc || !passOk) {
    if (userDoc) {
      const attempts = (userDoc.failedLoginAttempts || 0) + 1;
      userDoc.failedLoginAttempts = attempts;
      if (attempts >= MAX_FAILED_LOGINS) {
        userDoc.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        userDoc.failedLoginAttempts = 0;
      }
      await userDoc.save();
    }
    throw new HttpError(401, 'User not found or Wrong password');
  }

  // good password, so clear whatever the counter was on
  if (userDoc.failedLoginAttempts || userDoc.lockUntil) {
    userDoc.failedLoginAttempts = 0;
    userDoc.lockUntil = null;
    await userDoc.save();
  }

  const token = jwt.sign({
    username: userDoc.username,
    email: userDoc.email,
    firstName: userDoc.firstName,
    lastName: userDoc.lastName,
    fullName: userDoc.fullName,
    phone: userDoc.phone,
    bio: userDoc.bio,
    role: userDoc.role,
    id: userDoc._id
  }, JWT_SECRET, { expiresIn: '24h' });

  res.cookie('token', token, loginCookieOpts).json({
    id: userDoc._id,
    username: userDoc.username,
    email: userDoc.email,
    firstName: userDoc.firstName,
    lastName: userDoc.lastName,
    fullName: userDoc.fullName,
    phone: userDoc.phone,
    bio: userDoc.bio,
    role: userDoc.role
  });
});

// Forgot Password
router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res) => {
  const { email } = req.body;

  // generic response so we dont leak whether the account exists or what
  // provider its tied to
  const genericResponse = {
    message: 'If an account with that email exists, we have sent a password reset link.'
  };

  const user = await User.findOne({
    $or: [{ email }, { username: email }]
  });

  // bail out silently for missing user, missing email, or oauth-only accounts
  if (!user || !user.email || user.authProvider !== 'local') {
    return res.json(genericResponse);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = hashToken(rawToken);
  user.resetPasswordExpires = new Date(Date.now() + 3600000);
  await user.save();

  const emailResult = await sendPasswordResetEmail(user.email, rawToken, user.fullName);

  if (!emailResult.success) {
    console.error('Failed to send email:', emailResult.error);
    // still send the generic message - we dont want to reveal failure modes
  }

  return res.json(genericResponse);
});

// Reset Password
router.post('/reset-password', validate(resetPasswordSchema), async (req, res) => {
  const { token, newPassword } = req.body;

  const passwordError = checkPassword(newPassword);
  if (passwordError) {
    throw new HttpError(400, passwordError);
  }

  // tokens are stored hashed - hash the incoming one to look it up
  const user = await User.findOne({
    resetPasswordToken: hashToken(token),
    resetPasswordExpires: { $gt: new Date() }
  });

  if (!user) {
    throw new HttpError(400, 'Invalid or expired reset token');
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update user password and clear reset token
  user.password = hashedPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  // cuts off any session already signed in on this account
  user.passwordChangedAt = new Date();
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();
  await forgetIdentity(String(user._id));

  res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
});

// peek at an invite so the page can greet them by name. nothing sensitive here.
router.get('/invite/:token', async (req, res) => {
  const employee = await findByInvite(req.params.token);
  if (!employee) {
    throw new HttpError(400, 'This invite link is invalid or has expired');
  }
  res.json({
    name: employee.name,
    company: employee.company || '',
    position: employee.position || '',
    email: employee.email || ''
  });
});

// employee picks a username and password. we create their 'employee' login, link
// it to the record, and log them straight in.
router.post('/accept-invite', validate(acceptInviteSchema), async (req, res) => {
  const { token, username, password } = req.body;

  const trimmedPassword = password.trim();
  const passwordError = checkPassword(trimmedPassword);
  if (passwordError) {
    throw new HttpError(400, passwordError);
  }

  const employee = await findByInvite(token);
  if (!employee) {
    throw new HttpError(400, 'This invite link is invalid or has expired');
  }

  // username has to be free; email only matters if the record has one
  const clash = await User.findOne({
    $or: [
      { username },
      ...(employee.email ? [{ email: employee.email }] : [])
    ]
  });
  if (clash) {
    const field = clash.username === username ? 'username' : 'email';
    throw new HttpError(409, `That ${field} is already taken`);
  }

  // employee.name is a single field, so split off a first/last for the User
  const parts = (employee.name || '').trim().split(/\s+/);
  const firstName = parts[0] || employee.name || 'Employee';
  const lastName = parts.slice(1).join(' ') || '-';

  const hashedPassword = await bcrypt.hash(trimmedPassword, 10);

  const userDoc = await User.create({
    firstName,
    lastName,
    fullName: employee.name,
    email: employee.email || undefined,
    username,
    password: hashedPassword,
    authProvider: 'local',
    role: 'employee'
  });

  // link the record and burn the invite so the link can't be reused
  employee.linkedUserId = userDoc._id;
  employee.inviteTokenHash = null;
  employee.inviteExpires = null;
  await employee.save();

  const authToken = jwt.sign({
    username: userDoc.username,
    email: userDoc.email,
    firstName: userDoc.firstName,
    lastName: userDoc.lastName,
    fullName: userDoc.fullName,
    role: userDoc.role,
    id: userDoc._id
  }, JWT_SECRET, { expiresIn: '24h' });

  res.cookie('token', authToken, loginCookieOpts).status(201).json({
    id: userDoc._id,
    username: userDoc.username,
    email: userDoc.email,
    fullName: userDoc.fullName,
    role: userDoc.role
  });
});

// guest login lives at POST /auth/guest in routes/auth.js - see that file

module.exports = router;