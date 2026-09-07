const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const EmployeeModel = require('../models/employee');
const LeaveModel = require('../models/leave');
const ShiftModel = require('../models/shift');
const CompanyModel = require('../models/company');
const ShiftTemplateModel = require('../models/shiftTemplate');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { JWT_SECRET, NODE_ENV } = require('../config/constants');
const { forgetIdentity } = require('../middleware/auth');
const cache = require('../services/cache');
const { checkPassword } = require('../utils/password');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const tokenCookieOpts = {
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};

// Changing a password sets passwordChangedAt, which invalidates every token
// issued before now - including the one this request arrived with. So hand the
// caller a fresh cookie, or they'd be signed out by their own password change.
function reissueToken(res, user) {
  const token = jwt.sign({
    id: user._id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    role: user.role
  }, JWT_SECRET, { expiresIn: '24h' });

  res.cookie('token', token, tokenCookieOpts);
}

// Every route here verifies the cookie the same way the rest of the API does.
// It used to call jwt.verify inline in each handler, which is how the profile
// update ended up with no password length check while /register had one.
router.use(authenticateToken);

// Profile route - Get current user profile
router.get('/profile', async (req, res) => {
  try {
    // Fetch fresh user data from database
    const user = await User.findById(req.user.id);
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
      profilePicture: user.profilePicture,
      role: user.role || 'manager',
      hasPassword: !!user.password,
      authProvider: user.authProvider,
      theme: user.theme || 'light',
      textColor: user.textColor || '#1e293b',
      bgColor: user.bgColor || '#ffffff',
      borderColor: user.borderColor || '#e2e8f0'
    });
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Profile update route
router.put('/profile', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, bio, currentPassword, newPassword, theme, textColor, bgColor, borderColor } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check current password if provided and user wants to change password
    if (newPassword) {
      // User must have existing password to update it
      if (!user.password) {
        return res.status(400).json({ error: 'Please use create password endpoint first' });
      }
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set new password' });
      }
      if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }
      // this endpoint had no length check at all, so you could set a one
      // character password here even though /register refuses one
      const passwordError = checkPassword(newPassword);
      if (passwordError) {
        return res.status(400).json({ error: passwordError });
      }
    }

    // Update user details
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (firstName || lastName) {
      user.fullName = `${user.firstName} ${user.lastName}`;
    }
    if (email) {
      // has to be a string, or {"$ne": null} would match some other user and
      // wrongly report the address as taken
      if (typeof email !== 'string') {
        return res.status(400).json({ error: 'Email must be text' });
      }
      // Check if email is already taken by another user
      const existingEmailUser = await User.findOne({ email: email, _id: { $ne: user._id } });
      if (existingEmailUser) {
        return res.status(400).json({ error: 'Email is already taken by another user' });
      }
      user.email = email;
    }
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;

    // Update theme preferences
    if (theme !== undefined) user.theme = theme;
    if (textColor !== undefined) user.textColor = textColor;
    if (bgColor !== undefined) user.bgColor = bgColor;
    if (borderColor !== undefined) user.borderColor = borderColor;

    if (newPassword) {
      user.password = await bcrypt.hash(newPassword, 10);
      user.passwordChangedAt = new Date();
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
    }

    await user.save();
    await forgetIdentity(String(user._id));

    // keep this session alive, but only after the password actually changed
    if (newPassword) reissueToken(res, user);

    // Return updated user data
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      bio: user.bio,
      theme: user.theme,
      textColor: user.textColor,
      bgColor: user.bgColor,
      borderColor: user.borderColor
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

// Create password for OAuth users
router.post('/profile/create-password', authLimiter, async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: 'New password is required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user already has a password
    if (user.password) {
      return res.status(400).json({ error: 'User already has a password. Use update password instead.' });
    }

    const passwordError = checkPassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    // Hash and save the new password
    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();
    await user.save();
    await forgetIdentity(String(user._id));

    reissueToken(res, user);

    res.json({
      message: 'Password created successfully',
      hasPassword: true
    });
  } catch (err) {
    console.error('Create password error:', err);
    if (err.name === 'JsonWebTokenError') {
      res.clearCookie('token');
      return res.status(401).json({ error: 'Invalid token' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete account route.
//
// This wipes the account and everything under it and there's no undo, so anyone
// with a password on their account has to re-enter it. That way a stolen session
// cookie on its own isn't enough to destroy someone's data. OAuth and guest
// accounts have no password to check, so they go straight through.
router.delete('/delete', authLimiter, async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.password) {
      const { password } = req.body || {};
      if (!password || typeof password !== 'string') {
        return res.status(400).json({
          error: 'Enter your password to confirm you want to delete this account',
          passwordRequired: true
        });
      }
      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'That password is not correct' });
      }
    }

    // wipe everything tied to this user before removing the user record
    // otherwise we leave orphaned data scoped to a deleted userId
    await Promise.all([
      EmployeeModel.deleteMany({ userId }),
      LeaveModel.deleteMany({ userId }),
      ShiftModel.deleteMany({ userId }),
      CompanyModel.deleteMany({ userId }),
      ShiftTemplateModel.deleteMany({ userId }),
      EmployeeAvailabilityModel.deleteMany({ userId }),
      DashboardSettingsModel.deleteMany({ userId }),
    ]);

    await User.findByIdAndDelete(userId);

    await cache.invalidate(
      ['auth', 'employees', 'shifts', 'leave', 'companies', 'jobsite', 'settings',
       'laborcost', 'weeklysummary', 'timesheet', 'attendance', 'board'],
      userId
    );

    res.clearCookie('token', tokenCookieOpts).json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Account delete error:', err);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;