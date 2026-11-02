const createRouter = require('../utils/createRouter');
const passport = require('passport');
const router = createRouter();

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

const { authLimiter, guestLimiter } = require('../middleware/rateLimit');

const CLIENT_URL = process.env.CLIENT_URL;

// Guest auth - temporary in-memory session that expires in 30 minutes.
// limited because each call writes a real User row into the database.
router.post('/guest', guestLimiter, guestLogin);
router.post('/guest/logout', guestLogout);

// Google
router.get('/google', authLimiter,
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
router.get('/github', authLimiter,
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
