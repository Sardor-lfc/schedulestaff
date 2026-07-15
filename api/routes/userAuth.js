const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { JWT_SECRET, NODE_ENV } = require('../config/constants');
const { ROLES } = require('../config/roles');
const { sendPasswordResetEmail } = require('../config/email');
const { findByInvite } = require('../services/employeeAccess');

const router = express.Router();

// hash the reset token before saving so a db leak cant be used to reset passwords
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const PASSWORD_MIN_LENGTH = 8;

const loginCookieOpts = {
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};

// Registration
router.post('/register', async (req, res) => {
  const { firstName, lastName, fullName, email, phone, bio, username, password, authProvider, role } = req.body;

  if (!firstName || !lastName || !email || !username || !password || !authProvider) {
    return res.status(400).json({ message: 'Required fields are missing' });
  }

  // signup can pick a role; anything odd becomes manager.
  // for a real launch you'd stop the public form from sending 'admin'.
  const requestedRole = ROLES.includes(role) ? role : 'manager';

  const trimmedPassword = password.trim();

  if (trimmedPassword.length < PASSWORD_MIN_LENGTH) {
    return res.status(400).json({ message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters` });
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
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // Trim whitespace from password
  const trimmedPassword = password.trim();

  try {
    // Find user by email or username
    const userDoc = await User.findOne({
      $or: [
        { email: username },
        { username: username }
      ]
    });

    if (!userDoc) {
      return res.status(404).json('User not found or Wrong password');
    }

    const passOk = await bcrypt.compare(trimmedPassword, userDoc.password);

    if (passOk) {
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
    } else {
      res.status(401).json('User not found or Wrong password');
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json('Login failed');
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token').json({ message: 'Logout successful' });
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  // generic response so we dont leak whether the account exists or what
  // provider its tied to
  const genericResponse = {
    message: 'If an account with that email exists, we have sent a password reset link.'
  };

  if (!email) {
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

  if (newPassword.length < PASSWORD_MIN_LENGTH) {
    return res.status(400).json({ message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long` });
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
    await user.save();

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

  const trimmedPassword = password.trim();
  if (trimmedPassword.length < PASSWORD_MIN_LENGTH) {
    return res.status(400).json({ message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters` });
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