const express = require('express');
const router = express.Router();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const AppleStrategy = require('passport-apple');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { 
  GOOGLE_CLIENT_ID, 
  GOOGLE_CLIENT_SECRET,
  APPLE_CLIENT_ID,
  APPLE_CLIENT_SECRET 
} = require('../config/oauth');

const CLIENT_URL = 'http://localhost:3000';

// Google Strategy
passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:4000/auth/google/callback",
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      
      if (!user) {
        user = await User.create({
          username: profile.emails[0].value,
          googleId: profile.id,
          fullName: profile.displayName,
          email: profile.emails[0].value,
          authProvider: 'google',
          profilePicture: profile.photos?.[0]?.value
        });
      }
      
      return done(null, user);
    } catch (error) {
      console.error('Google Strategy Error:', error);
      return done(error, null);
    }
  }
));

// Apple Strategy
passport.use(new AppleStrategy({
    clientID: APPLE_CLIENT_ID,
    teamID: 'YOUR_TEAM_ID',
    callbackURL: "http://localhost:4000/auth/apple/callback",
    keyID: 'YOUR_KEY_ID',
    privateKeyLocation: 'path/to/AuthKey.p8'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ appleId: profile.id });
      
      if (!user) {
        user = await User.create({
          username: profile.email,
          appleId: profile.id,
          fullName: profile.name.firstName + ' ' + profile.name.lastName,
          authProvider: 'apple'
        });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

// Guest Authentication
router.post('/guest', async (req, res) => {
  try {
    const guestUser = await User.create({
      username: `guest_${Date.now()}`,
      fullName: 'Guest User',
      authProvider: 'guest',
      isGuest: true
    });

    const token = jwt.sign(
      { id: guestUser._id, username: guestUser.username, fullName: guestUser.fullName },
      process.env.JWT_SECRET
    );

    res.cookie('token', token, { httpOnly: true }).json({
      id: guestUser._id,
      username: guestUser.username,
      fullName: guestUser.fullName
    });
  } catch (error) {
    res.status(500).json({ message: 'Guest login failed', error: error.message });
  }
});

// Google Auth Routes
router.get('/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    prompt: 'select_account'
  })
);

router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: `${CLIENT_URL}/login`,
    failureMessage: true
  }),
  async (req, res) => {
    try {
      if (!req.user) {
        return res.redirect(`${CLIENT_URL}/login`);
      }

      const token = jwt.sign(
        { 
          id: req.user._id, 
          username: req.user.username, 
          fullName: req.user.fullName,
          email: req.user.email,
          profilePicture: req.user.profilePicture
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '30d' }
      );
      
      // Set both session and JWT cookie
      req.session.user = req.user;
      
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      const userDataParams = new URLSearchParams({
        id: req.user._id.toString(),
        username: req.user.username,
        fullName: req.user.fullName,
        email: req.user.email,
        profilePicture: req.user.profilePicture || ''
      }).toString();

      res.redirect(`${CLIENT_URL}/auth/success?${userDataParams}`);
    } catch (error) {
      console.error('Callback Error:', error);
      res.redirect(`${CLIENT_URL}/login`);
    }
  }
);

// Apple Auth Routes
router.get('/apple',
  passport.authenticate('apple', { scope: ['email', 'name'] })
);

router.get('/apple/callback',
  passport.authenticate('apple', { failureRedirect: '/login' }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, username: req.user.username, fullName: req.user.fullName },
      process.env.JWT_SECRET
    );
    res.cookie('token', token, { httpOnly: true }).redirect('/dashboard');
  }
);

// Add a success route handler
router.get('/success', (req, res) => {
  const { token } = req.query;
  if (token) {
    res.cookie('token', token, { 
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      domain: 'localhost'
    }).redirect(`${CLIENT_URL}/dashboard`);
  } else {
    res.redirect(`${CLIENT_URL}/login`);
  }
});

// Add session check middleware
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect(`${CLIENT_URL}/login`);
};

// Add a protected route example
router.get('/protected', isAuthenticated, (req, res) => {
  res.json({ user: req.user });
});

// Add auth check endpoint
router.get('/check', (req, res) => {
  if (req.user) {
    res.json({
      isAuthenticated: true,
      user: {
        id: req.user._id,
        username: req.user.username,
        fullName: req.user.fullName,
        email: req.user.email,
        profilePicture: req.user.profilePicture
      }
    });
  } else {
    res.json({ isAuthenticated: false });
  }
});

// Add logout endpoint
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error logging out' });
    }
    res.clearCookie('token');
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Error destroying session' });
      }
      res.json({ success: true });
    });
  });
});

module.exports = router; 