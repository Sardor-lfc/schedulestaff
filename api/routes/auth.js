const express = require('express');
const passport = require('passport');
const router = express.Router();

// registers the Google + GitHub passport strategies on require
require('../config/passportStrategies');

const { guestLogin, guestLogout } = require('../controllers/guestAuthController');
const {
  oauthCallback,
  authSuccess,
  checkAuth,
  logout,
  isAuthenticated
} = require('../controllers/authController');

const CLIENT_URL = process.env.CLIENT_URL;

// Guest auth - temporary in-memory session that expires in 30 minutes
router.post('/guest', guestLogin);
router.post('/guest/logout', guestLogout);

// Google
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
  oauthCallback('google')
);

// GitHub
router.get('/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

router.get('/github/callback',
  passport.authenticate('github', {
    failureRedirect: `${CLIENT_URL}/login?error=github_auth_failed`,
    failureMessage: true
  }),
  oauthCallback('github')
);

router.get('/success', authSuccess);
router.get('/protected', isAuthenticated, (req, res) => res.json({ user: req.user }));
router.get('/check', checkAuth);
router.post('/logout', logout);

module.exports = router;
