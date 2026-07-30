const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, NODE_ENV } = require('../config/constants');

const CLIENT_URL = process.env.CLIENT_URL;

// shared cookie config so we dont repeat ourselves
const tokenCookieOpts = {
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
};

function signUserToken(user, provider) {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      profilePicture: user.profilePicture,
      role: user.role,
      provider
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// new session id, same contents. resolves either way so a failure can't block login.
function regenerateSession(req) {
  return new Promise((resolve) => {
    if (!req.session || typeof req.session.regenerate !== 'function') return resolve();

    const passportData = req.session.passport;

    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regenerate failed:', err);
        return resolve();
      }
      // put passport's login back, or the next request won't know who they are
      if (passportData) req.session.passport = passportData;
      resolve();
    });
  });
}

// Google and GitHub callbacks do the exact same thing once passport has
// resolved the user, so build the handler from the provider name.
function oauthCallback(provider) {
  return async (req, res) => {
    try {
      if (!req.user) {
        console.error(`${provider} callback: No user found`);
        return res.redirect(`${CLIENT_URL}/login?error=no_user_found`);
      }

      const token = signUserToken(req.user, provider);

      // fresh id now they're signed in, or an id planted before the login still works
      await regenerateSession(req);

      req.session.user = req.user;
      res.cookie('token', token, tokenCookieOpts);

      const userDataParams = new URLSearchParams({
        id: req.user._id.toString(),
        username: req.user.username,
        fullName: req.user.fullName,
        email: req.user.email || '',
        profilePicture: req.user.profilePicture || '',
        provider
      }).toString();

      res.redirect(`${CLIENT_URL}/auth/success?${userDataParams}`);
    } catch (error) {
      console.error(`${provider} Callback Error:`, error);
      res.redirect(`${CLIENT_URL}/login?error=callback_error`);
    }
  };
}

// oauthCallback sets the cookie itself. don't take a ?token= here, that lets anyone
// log someone else into an account they picked.
function authSuccess(req, res) {
  res.redirect(`${CLIENT_URL}/dashboard`);
}

const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect(`${CLIENT_URL}/login`);
};

function toAuthUser(user) {
  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    profilePicture: user.profilePicture,
    role: user.role || 'manager',
    provider: user.authProvider
  };
}

async function checkAuth(req, res) {
  try {
    if (req.user) {
      return res.json({ isAuthenticated: true, user: toAuthUser(req.user) });
    }

    const { token } = req.cookies;
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (user) {
          return res.json({ isAuthenticated: true, user: toAuthUser(user) });
        }
      } catch (jwtError) {
        // invalid token, fall through to not authenticated
      }
    }

    res.json({ isAuthenticated: false });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// logout works whether the user has a JWT cookie or only a session, so we
// dont gate it on authenticateToken
async function logout(req, res) {
  try {
    let userId = null;

    const cookieToken = req.cookies && req.cookies.token;
    if (cookieToken) {
      try {
        const decoded = jwt.verify(cookieToken, JWT_SECRET);
        userId = decoded.id;
      } catch (e) {
        // bad token is fine here, we still clear it below
      }
    }

    if (!userId && req.session && req.session.user) {
      userId = req.session.user._id;
    }

    if (userId) {
      const user = await User.findById(userId);
      if (user && user.isGuest) {
        // hand off to guestLogout so it can clean up the guest's data
        req.user = { id: String(userId) };
        const { guestLogout } = require('./guestAuthController');
        return guestLogout(req, res);
      }
    }

    const finishLogout = () => {
      res.clearCookie('token', tokenCookieOpts);
      if (req.session) {
        return req.session.destroy(() => res.json({ success: true }));
      }
      res.json({ success: true });
    };

    if (typeof req.logout === 'function') {
      return req.logout((err) => {
        if (err) return res.status(500).json({ error: 'Error logging out' });
        finishLogout();
      });
    }

    finishLogout();
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
}

module.exports = { oauthCallback, authSuccess, checkAuth, logout, isAuthenticated };
