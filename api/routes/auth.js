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

const CLIENT_URL = process.env.CLIENT_URL;
const SERVER_URL = process.env.SERVER_URL ;

// Google Strategy
passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: `${SERVER_URL}/auth/google/callback`,
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      // First, try to find user by googleId
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        // If not found by googleId, check if user exists with this email
        const email = profile.emails[0].value;
        user = await User.findOne({ email: email });

        if (user) {
          // User exists with this email, link Google account to existing user
          const displayName = profile.displayName || '';
          const nameParts = displayName.trim().split(' ');
          const firstName = nameParts[0] || 'User';
          const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Unknown';

          user.googleId = profile.id;
          user.firstName = user.firstName || firstName;
          user.lastName = user.lastName || lastName;
          user.fullName = user.fullName || profile.displayName || `${firstName} ${lastName}`;
          user.authProvider = user.authProvider || 'google';
          user.profilePicture = user.profilePicture || profile.photos?.[0]?.value;
          await user.save();
        } else {
          // Create new user since email doesn't exist in database
          const displayName = profile.displayName || '';
          const nameParts = displayName.trim().split(' ');
          const firstName = nameParts[0] || 'User';
          const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Unknown';

          user = await User.create({
            username: email,
            googleId: profile.id,
            firstName: firstName,
            lastName: lastName,
            fullName: profile.displayName || `${firstName} ${lastName}`,
            email: email,
            authProvider: 'google',
            profilePicture: profile.photos?.[0]?.value
          });
        }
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
    callbackURL: `${SERVER_URL}/auth/github/callback`,
    scope: ['user:email']
  },
  async function(accessToken, refreshToken, profile, done) {
    try {
      // First try to find user by githubId
      let user = await User.findOne({ githubId: profile.id });

      if (!user) {
        // If not found by githubId, check if user exists with this email
        const email = profile.emails?.[0]?.value;
        if (email) {
          user = await User.findOne({ email: email });
        }

        if (user) {
          // User exists with this email, link GitHub account to existing user
          const displayName = profile.displayName || profile.username || '';
          const nameParts = displayName.trim().split(' ');
          const firstName = nameParts[0] || profile.username || 'User';
          const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'GitHub';

          user.githubId = profile.id;
          user.firstName = user.firstName || firstName;
          user.lastName = user.lastName || lastName;
          user.fullName = user.fullName || profile.displayName || profile.username || `${firstName} ${lastName}`;
          user.authProvider = user.authProvider || 'github';
          user.profilePicture = user.profilePicture || profile.photos?.[0]?.value;
          user.githubAccessToken = accessToken;
          await user.save();
        } else {
          // Create new user since email doesn't exist in database
          const username = email || profile.username;
          const displayName = profile.displayName || profile.username || '';
          const nameParts = displayName.trim().split(' ');
          const firstName = nameParts[0] || profile.username || 'User';
          const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'GitHub';

          user = await User.create({
            username: username,
            githubId: profile.id,
            firstName: firstName,
            lastName: lastName,
            fullName: profile.displayName || profile.username || `${firstName} ${lastName}`,
            email: email,
            profilePicture: profile.photos?.[0]?.value,
            authProvider: 'github',
            githubUsername: profile.username,
            githubProfile: profile.profileUrl,
            githubAccessToken: accessToken
          });
        }
      } else {
        // Update existing user's information
        const displayName = profile.displayName || profile.username || '';
        const nameParts = displayName.trim().split(' ');
        const firstName = nameParts[0] || profile.username || 'User';
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'GitHub';

        user.firstName = firstName;
        user.lastName = lastName;
        user.fullName = profile.displayName || profile.username || `${firstName} ${lastName}`;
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

    // Create guest user
    const guestUser = await User.create({
      username,
      fullName,
      authProvider: 'guest',
      isGuest: true,
      email: `${username}@guest.com`,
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
        isGuest: true
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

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
      profilePicture: guestUser.profilePicture,
      isGuest: true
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
    failureRedirect: `${CLIENT_URL}/login?error=google_auth_failed`,
    failureMessage: true
  }),
  async (req, res) => {
    try {
      if (!req.user) {
        console.error('Google callback: No user found');
        return res.redirect(`${CLIENT_URL}/login?error=no_user_found`);
      }

      const token = jwt.sign(
        {
          id: req.user._id,
          username: req.user.username,
          fullName: req.user.fullName,
          email: req.user.email,
          profilePicture: req.user.profilePicture,
          provider: 'google'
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
        domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      const userDataParams = new URLSearchParams({
        id: req.user._id.toString(),
        username: req.user.username,
        fullName: req.user.fullName,
        email: req.user.email,
        profilePicture: req.user.profilePicture || '',
        provider: 'google'
      }).toString();

      res.redirect(`${CLIENT_URL}/auth/success?${userDataParams}`);
    } catch (error) {
      console.error('Google Callback Error:', error);
      res.redirect(`${CLIENT_URL}/login?error=callback_error`);
    }
  }
);

// GitHub Auth Routes
router.get('/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

router.get('/github/callback',
  passport.authenticate('github', {
    failureRedirect: `${CLIENT_URL}/login?error=github_auth_failed`,
    failureMessage: true
  }),
  async (req, res) => {
    try {
      if (!req.user) {
        console.error('GitHub callback: No user found');
        return res.redirect(`${CLIENT_URL}/login?error=no_user_found`);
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
        domain: process.env.NODE_ENV === 'production' ? undefined : 'localhost',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      // Use consistent redirect pattern like Google OAuth
      const userDataParams = new URLSearchParams({
        id: req.user._id.toString(),
        username: req.user.username,
        fullName: req.user.fullName,
        email: req.user.email || '',
        profilePicture: req.user.profilePicture || '',
        provider: 'github'
      }).toString();

      res.redirect(`${CLIENT_URL}/auth/success?${userDataParams}`);
    } catch (error) {
      console.error('GitHub Callback Error:', error);
      res.redirect(`${CLIENT_URL}/login?error=callback_error`);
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
router.get('/check', async (req, res) => {
  try {
    // Check if user is authenticated via session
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
      return;
    }

    // Check if user is authenticated via JWT cookie
    const { token } = req.cookies;
    if (token) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dgdgdgrgdrgdrgddr');
        const User = require('../models/User');
        const user = await User.findById(decoded.id);
        
        if (user) {
          res.json({
            isAuthenticated: true,
            user: {
              id: user._id,
              username: user.username,
              fullName: user.fullName,
              email: user.email,
              profilePicture: user.profilePicture,
              provider: user.authProvider
            }
          });
          return;
        }
      } catch (jwtError) {
        // Invalid token, continue to not authenticated
      }
    }

    res.json({ isAuthenticated: false });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(500).json({ error: 'Internal server error' });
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