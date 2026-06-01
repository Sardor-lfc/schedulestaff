const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET
} = require('./oauth');

const SERVER_URL = process.env.SERVER_URL;

// OAuth providers give us a single display name, but we store first/last
// separately. Split on the first space and fall back when a part is missing.
function splitName(displayName, fallbackFirst, fallbackLast) {
  const parts = (displayName || '').trim().split(' ');
  const firstName = parts[0] || fallbackFirst;
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : fallbackLast;
  return { firstName, lastName };
}

passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: `${SERVER_URL}/auth/google/callback`,
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        const email = profile.emails[0].value;
        user = await User.findOne({ email: email });

        const { firstName, lastName } = splitName(profile.displayName, 'User', 'Unknown');

        if (user) {
          // email already exists, link the google account onto it
          user.googleId = profile.id;
          user.firstName = user.firstName || firstName;
          user.lastName = user.lastName || lastName;
          user.fullName = user.fullName || profile.displayName || `${firstName} ${lastName}`;
          user.authProvider = user.authProvider || 'google';
          user.profilePicture = user.profilePicture || profile.photos?.[0]?.value;
          await user.save();
        } else {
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

passport.use(new GitHubStrategy({
    clientID: GITHUB_CLIENT_ID,
    clientSecret: GITHUB_CLIENT_SECRET,
    callbackURL: `${SERVER_URL}/auth/github/callback`,
    scope: ['user:email']
  },
  async function(accessToken, refreshToken, profile, done) {
    try {
      let user = await User.findOne({ githubId: profile.id });
      const displayName = profile.displayName || profile.username || '';

      if (!user) {
        const email = profile.emails?.[0]?.value;
        if (email) {
          user = await User.findOne({ email: email });
        }

        const { firstName, lastName } = splitName(displayName, profile.username || 'User', 'GitHub');

        if (user) {
          // email already exists, link the github account onto it
          user.githubId = profile.id;
          user.firstName = user.firstName || firstName;
          user.lastName = user.lastName || lastName;
          user.fullName = user.fullName || profile.displayName || profile.username || `${firstName} ${lastName}`;
          user.authProvider = user.authProvider || 'github';
          user.profilePicture = user.profilePicture || profile.photos?.[0]?.value;
          user.githubAccessToken = accessToken;
          await user.save();
        } else {
          user = await User.create({
            username: email || profile.username,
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
        // returning github user, refresh their details
        const { firstName, lastName } = splitName(displayName, profile.username || 'User', 'GitHub');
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
