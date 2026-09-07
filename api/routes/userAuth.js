const express = require('express');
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

const router = express.Router();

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

// every route in here is worth guessing at, so they all get the tight limiter
router.use(authLimiter);

// Registration
router.post('/register', async (req, res) => {
  const { firstName, lastName, fullName, email, phone, bio, username, password, authProvider, role } = req.body;

  if (!firstName || !lastName || !email || !username || !password || !authProvider) {
    return res.status(400).json({ message: 'Required fields are missing' });
  }

  if (typeof password !== 'string' || typeof username !== 'string') {
    return res.status(400).json({ message: 'Username and password must be text' });
  }

  // local signups only. claiming 'google' here makes an account with no password.
  if (authProvider !== 'local') {
    return res.status(400).json({ message: 'Use the provider sign-in buttons for social accounts' });
  }

  const requestedRole = SELF_SIGNUP_ROLES.includes(role) ? role : 'manager';

  const trimmedPassword = password.trim();

  const passwordError = checkPassword(trimmedPassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  try {
    // Check if user already exists by email or username
    const existingUser = await User.findOne({
      $or: [
        { email: email },
        { username: username }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email or username already exists' });
    }

    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);

    const userDoc = await User.create({
      firstName,
      lastName,
      fullName,
      email,
      phone: phone || '',
      bio: bio || '',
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
// every failure returns the same 401, and we run the compare even with no user.
// a 404 or a fast reply would both give away which usernames are real.
const DUMMY_HASH = '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json('Username and password are required');
  }

  const trimmedPassword = password.trim();
  const badCredentials = () => res.status(401).json('User not found or Wrong password');

  try {
    // Find user by email or username
    const userDoc = await User.findOne({
      $or: [
        { email: username },
        { username: username }
      ]
    });

    if (userDoc && userDoc.lockUntil && userDoc.lockUntil > new Date()) {
      const minutes = Math.ceil((userDoc.lockUntil - Date.now()) / 60000);
      return res.status(429).json(`Too many failed attempts. Try again in ${minutes} minute(s).`);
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
      return badCredentials();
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
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json('Login failed');
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token', clearCookieOpts).json({ message: 'Logout successful' });
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  // generic response so we dont leak whether the account exists or what
  // provider its tied to
  const genericResponse = {
    message: 'If an account with that email exists, we have sent a password reset link.'
  };

  // string only. {"$ne": null} would find any user and mail them a reset link.
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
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
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  if (typeof token !== 'string') {
    return res.status(400).json({ message: 'Invalid or expired reset token' });
  }

  const passwordError = checkPassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  try {
    // tokens are stored hashed - hash the incoming one to look it up
    const user = await User.findOne({
      resetPasswordToken: hashToken(token),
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
    // cuts off any session already signed in on this account
    user.passwordChangedAt = new Date();
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();
    await forgetIdentity(String(user._id));

    res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// peek at an invite so the page can greet them by name. nothing sensitive here.
router.get('/invite/:token', async (req, res) => {
  try {
    const employee = await findByInvite(req.params.token);
    if (!employee) {
      return res.status(400).json({ error: 'This invite link is invalid or has expired' });
    }
    res.json({
      name: employee.name,
      company: employee.company || '',
      position: employee.position || '',
      email: employee.email || ''
    });
  } catch (error) {
    console.error('Invite preview error:', error);
    res.status(500).json({ error: 'Failed to check invite' });
  }
});

// employee picks a username and password. we create their 'employee' login, link
// it to the record, and log them straight in.
router.post('/accept-invite', async (req, res) => {
  const { token, username, password } = req.body;

  if (!token || !username || !password) {
    return res.status(400).json({ message: 'Invite, username and password are required' });
  }

  if (typeof username !== 'string' || typeof password !== 'string' || typeof token !== 'string') {
    return res.status(400).json({ message: 'Invite, username and password must be text' });
  }

  const trimmedPassword = password.trim();
  const passwordError = checkPassword(trimmedPassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  try {
    const employee = await findByInvite(token);
    if (!employee) {
      return res.status(400).json({ message: 'This invite link is invalid or has expired' });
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
      return res.status(400).json({ message: `That ${field} is already taken` });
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

    res.cookie('token', authToken, loginCookieOpts).json({
      id: userDoc._id,
      username: userDoc.username,
      email: userDoc.email,
      fullName: userDoc.fullName,
      role: userDoc.role
    });
  } catch (err) {
    console.error('Accept invite error:', err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || { field: 1 })[0];
      return res.status(400).json({ message: `That ${field} is already taken` });
    }
    res.status(500).json({ message: 'Could not set up your login' });
  }
});

// guest login lives at POST /auth/guest in routes/auth.js - see that file

module.exports = router;