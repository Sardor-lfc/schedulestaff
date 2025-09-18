const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/constants');
const { sendPasswordResetEmail } = require('../config/email');

const router = express.Router();

// Registration
router.post('/register', async (req, res) => {
  const { firstName, lastName, fullName, email, phone, bio, username, password, authProvider } = req.body;

  if (!firstName || !lastName || !email || !username || !password || !authProvider) {
    return res.status(400).json({ message: 'Required fields are missing' });
  }

  // Trim whitespace from password
  const trimmedPassword = password.trim();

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
      authProvider
    });

    const token = jwt.sign({
      username: userDoc.username,
      email: userDoc.email,
      firstName: userDoc.firstName,
      lastName: userDoc.lastName,
      fullName: userDoc.fullName,
      id: userDoc._id
    }, JWT_SECRET);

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
        id: userDoc._id
      }, JWT_SECRET);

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
router.post('/reset-password', async (req, res) => {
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

// Guest login
router.post('/guest', async (req, res) => {
  try {
    const guestUser = await User.create({
      username: `guest_${Date.now()}`, // Unique username for guest
      fullName: 'Guest User',
      authProvider: 'guest',
      guestExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Set expiration to 24 hours
    });
    const token = jwt.sign({ username: guestUser.username, fullName: guestUser.fullName, id: guestUser._id }, JWT_SECRET);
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

module.exports = router;