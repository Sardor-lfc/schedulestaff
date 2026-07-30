const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/constants');

// check the signature, then read the role off the user record instead of the token.
// tokens last 24h (30 days on oauth), so a role change would sit unused until then.
const authenticateToken = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized - No token provided' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid token' });
  }

  try {
    const user = await User.findById(decoded.id)
      .select('username email firstName lastName fullName phone bio role isGuest passwordChangedAt')
      .lean();

    if (!user) {
      res.clearCookie('token');
      return res.status(401).json({ error: 'Invalid token' });
    }

    // a password change kills older tokens, so a stolen cookie dies on reset
    if (user.passwordChangedAt && decoded.iat) {
      const changedAt = Math.floor(new Date(user.passwordChangedAt).getTime() / 1000);
      if (decoded.iat < changedAt) {
        res.clearCookie('token');
        return res.status(401).json({ error: 'Session expired, please sign in again' });
      }
    }

    req.user = {
      id: String(user._id),
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      bio: user.bio,
      role: user.role,
      isGuest: Boolean(user.isGuest),
      provider: decoded.provider
    };

    next();
  } catch (err) {
    console.error('Auth lookup error:', err);
    return res.status(500).json({ error: 'Could not verify your session' });
  }
};

module.exports = { authenticateToken };
