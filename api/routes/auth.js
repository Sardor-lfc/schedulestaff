const express = require('express');
const router = express.Router();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { 
  GOOGLE_CLIENT_ID, 
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET 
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

// GitHub Strategy
passport.use(new GitHubStrategy({
    clientID: GITHUB_CLIENT_ID,
    clientSecret: GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:4000/auth/github/callback",
    scope: ['user:email']
  },
  async function(accessToken, refreshToken, profile, done) {
    try {
      // First try to find existing user
      let user = await User.findOne({ githubId: profile.id });
      
      if (!user) {
        // Create new user if doesn't exist
        const email = profile.emails?.[0]?.value;
        const username = email || profile.username; // Use email as username if available

        user = await User.create({
          username: username,
          githubId: profile.id,
          fullName: profile.displayName || profile.username,
          email: email,
          profilePicture: profile.photos?.[0]?.value,
          authProvider: 'github',
          githubUsername: profile.username,
          githubProfile: profile.profileUrl,
          githubAccessToken: accessToken
        });
      } else {
        // Update existing user's information
        user.fullName = profile.displayName || profile.username;
        user.email = profile.emails?.[0]?.value || user.email;
        user.profilePicture = profile.photos?.[0]?.value || user.profilePicture;
        user.githubAccessToken = accessToken;
        await user.save();
      }
      
      return done(null, user);
    } catch (error) {
      console.error('GitHub Strategy Error:', error);
      return done(error, null);
    }
  }
));

// Guest Authentication
router.post('/guest', async (req, res) => {
  try {
    // Generate random guest username
    const guestId = Math.random().toString(36).substring(2, 8);
    const username = `guest_${guestId}`;
    const fullName = `Guest User ${guestId}`;

    // Create or find guest user
    let guestUser = await User.create({
      username: username,
      fullName: fullName,
      authProvider: 'guest',
      email: `${username}@guest.com`,
      // Optional: Add a default guest avatar
      profilePicture: 'https://ui-avatars.com/api/?name=Guest+User'
    });

    // Create JWT token
    const token = jwt.sign(
      {
        id: guestUser._id,
        username: guestUser.username,
        fullName: guestUser.fullName,
        email: guestUser.email,
        profilePicture: guestUser.profilePicture,
        provider: 'guest'
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' } // Guest sessions last 24 hours
    );

    // Set session
    req.session.user = guestUser;

    // Send response with cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }).json({
      id: guestUser._id,
      username: guestUser.username,
      fullName: guestUser.fullName,
      email: guestUser.email,
      profilePicture: guestUser.profilePicture
    });

  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({ error: 'Failed to create guest account' });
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

// GitHub Auth Routes
router.get('/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

router.get('/github/callback',
  passport.authenticate('github', { 
    failureRedirect: 'http://localhost:3000/login',
    failureMessage: true
  }),
  async (req, res) => {
    try {
      if (!req.user) {
        return res.redirect('http://localhost:3000/login');
      }

      // Create JWT token
      const token = jwt.sign(
        { 
          id: req.user._id,
          username: req.user.username,
          fullName: req.user.fullName,
          email: req.user.email,
          profilePicture: req.user.profilePicture,
          provider: 'github'
        }, 
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '30d' }
      );

      // Set session
      req.session.user = req.user;
      
      // Set cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      // Log the successful authentication
      console.log('GitHub authentication successful:', {
        userId: req.user._id,
        username: req.user.username,
        provider: 'github'
      });

      // Redirect to dashboard
      res.redirect('http://localhost:3000/dashboard');
    } catch (error) {
      console.error('GitHub Callback Error:', error);
      res.redirect('http://localhost:3000/login');
    }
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
        profilePicture: req.user.profilePicture,
        provider: req.user.authProvider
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