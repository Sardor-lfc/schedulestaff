const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/constants');
const { sendPasswordResetEmail } = require('../config/email');

class AuthService {
  // Generate JWT token
  static generateToken(user) {
    return jwt.sign({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      bio: user.bio,
      id: user._id
    }, JWT_SECRET);
  }

  // Hash password
  static async hashPassword(password) {
    return await bcrypt.hash(password.trim(), 10);
  }

  // Compare password
  static async comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password.trim(), hashedPassword);
  }

  // Find user by email or username
  static async findUserByCredentials(identifier) {
    return await User.findOne({
      $or: [
        { email: identifier },
        { username: identifier }
      ]
    });
  }

  // Check if user exists by email or username
  static async checkUserExists(email, username) {
    return await User.findOne({
      $or: [
        { email: email },
        { username: username }
      ]
    });
  }

  // Generate password reset token
  static generateResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Send password reset email
  static async sendPasswordReset(email, user) {
    const resetToken = this.generateResetToken();
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    const emailToSend = user.email || email;
    return await sendPasswordResetEmail(emailToSend, resetToken, user.fullName);
  }

  // Validate reset token
  static async validateResetToken(token) {
    return await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });
  }

  // Reset password
  static async resetPassword(user, newPassword) {
    user.password = await this.hashPassword(newPassword);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
  }

  // Create guest user
  static async createGuestUser() {
    return await User.create({
      username: `guest_${Date.now()}`,
      fullName: 'Guest User',
      authProvider: 'guest',
      guestExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });
  }

  // Set cookie options
  static getCookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    };
  }
}

module.exports = AuthService;