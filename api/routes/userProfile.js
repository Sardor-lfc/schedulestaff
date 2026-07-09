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
const { JWT_SECRET } = require('../config/constants');

const router = express.Router();

const PASSWORD_MIN_LENGTH = 8;

// Profile route - Get current user profile
router.get('/profile', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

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
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { firstName, lastName, email, phone, bio, currentPassword, newPassword, theme, textColor, bgColor, borderColor } = req.body;

    const user = await User.findById(decoded.id);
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

    // Update theme preferences
    if (theme !== undefined) user.theme = theme;
    if (textColor !== undefined) user.textColor = textColor;
    if (bgColor !== undefined) user.bgColor = bgColor;
    if (borderColor !== undefined) user.borderColor = borderColor;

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
router.post('/profile/create-password', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: 'New password is required' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user already has a password
    if (user.password) {
      return res.status(400).json({ error: 'User already has a password. Use update password instead.' });
    }

    if (newPassword.length < PASSWORD_MIN_LENGTH) {
      return res.status(400).json({ error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long` });
    }

    // Hash and save the new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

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

// Delete account route
router.delete('/delete', async (req, res) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  let userId;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    userId = decoded.id;
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid token' });
  }

  try {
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

    res.clearCookie('token').json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Account delete error:', err);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;