const createRouter = require('../utils/createRouter');
const { z } = require('zod');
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
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');

const router = createRouter();

const updateAccountSchema = z.object({
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  email: z.string().trim().email('is not a valid email').or(z.literal('')).optional(),
  phone: z.string().nullish(),
  bio: z.string().max(1000).nullish(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  theme: z.string().optional(),
  textColor: z.string().optional(),
  bgColor: z.string().optional(),
  borderColor: z.string().optional()
});

const createPasswordSchema = z.object({
  newPassword: z.string().min(1, 'is required')
});

const deleteAccountSchema = z.object({
  password: z.string().optional()
});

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

router.get('/', async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new HttpError(404, 'User not found');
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
});

router.put('/', validate(updateAccountSchema), async (req, res) => {
  const { firstName, lastName, email, phone, bio, currentPassword, newPassword, theme, textColor, bgColor, borderColor } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (newPassword) {
    if (!user.password) {
      throw new HttpError(400, 'Please use create password endpoint first');
    }
    if (!currentPassword) {
      throw new HttpError(400, 'Current password is required to set new password');
    }
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      throw new HttpError(401, 'Current password is incorrect');
    }
    const passwordError = checkPassword(newPassword);
    if (passwordError) {
      throw new HttpError(400, passwordError);
    }
  }

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (firstName || lastName) {
    user.fullName = `${user.firstName} ${user.lastName}`;
  }
  if (email) {
    const existingEmailUser = await User.findOne({ email, _id: { $ne: user._id } });
    if (existingEmailUser) {
      throw new HttpError(409, 'Email is already taken by another user');
    }
    user.email = email;
  }
  if (phone !== undefined) user.phone = phone;
  if (bio !== undefined) user.bio = bio;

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
});

// for OAuth users who signed up without one
router.post('/password', authLimiter, validate(createPasswordSchema), async (req, res) => {
  const { newPassword } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (user.password) {
    throw new HttpError(409, 'User already has a password. Use update password instead.');
  }

  const passwordError = checkPassword(newPassword);
  if (passwordError) {
    throw new HttpError(400, passwordError);
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.passwordChangedAt = new Date();
  await user.save();
  await forgetIdentity(String(user._id));

  reissueToken(res, user);

  res.json({
    message: 'Password created successfully',
    hasPassword: true
  });
});

// Delete account route.
//
// This wipes the account and everything under it and there's no undo, so anyone
// with a password on their account has to re-enter it. That way a stolen session
// cookie on its own isn't enough to destroy someone's data. OAuth and guest
// accounts have no password to check, so they go straight through.
router.delete('/', authLimiter, validate(deleteAccountSchema), async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId);
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  if (user.password) {
    const { password } = req.body;
    if (!password) {
      throw new HttpError(400, 'Enter your password to confirm you want to delete this account', {
        passwordRequired: true
      });
    }
    if (!(await bcrypt.compare(password, user.password))) {
      throw new HttpError(401, 'That password is not correct');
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
});

module.exports = router;