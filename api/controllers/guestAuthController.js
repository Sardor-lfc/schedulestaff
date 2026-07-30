const crypto = require('crypto');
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

const guestLogin = async (req, res) => {
  try {
    // this becomes the username, so crypto - Math.random is easy enough to guess
    const guestId = crypto.randomBytes(4).toString('hex').toUpperCase();
    const username = `guest_${guestId}`;
    const fullName = `Guest User ${guestId}`;

    const guestUser = await User.create({
      username: username,
      firstName: 'Guest',
      lastName: guestId,
      fullName: fullName,
      authProvider: 'guest',
      isGuest: true,
      email: `${username}@guest.com`,
      profilePicture: `https://ui-avatars.com/api/?name=Guest+User+${guestId}&background=9333EA&color=fff&size=200`
    });

    const token = jwt.sign(
      {
        id: guestUser._id,
        username: guestUser.username,
        fullName: guestUser.fullName,
        email: guestUser.email,
        profilePicture: guestUser.profilePicture,
        role: guestUser.role,
        isGuest: true
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      id: guestUser._id,
      username: guestUser.username,
      fullName: guestUser.fullName,
      email: guestUser.email,
      profilePicture: guestUser.profilePicture,
      role: guestUser.role,
      isGuest: true
    });

  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({
      error: 'Failed to create guest account',
      message: error.message
    });
  }
};

// wipes the guest user and everything they created
const guestLogout = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(400).json({
        error: 'No user ID found'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    if (!user.isGuest) {
      return res.status(403).json({
        error: 'This operation is only allowed for guest users'
      });
    }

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

    res.clearCookie('token');

    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error('Session destruction error:', err);
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Guest account and all associated data deleted successfully'
    });

  } catch (error) {
    console.error('Guest logout error:', error);
    res.status(500).json({
      error: 'Failed to delete guest account',
      message: error.message
    });
  }
};

module.exports = {
  guestLogin,
  guestLogout
};
