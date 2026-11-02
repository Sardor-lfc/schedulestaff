const cors = require('cors');

const isProduction = process.env.NODE_ENV === 'production';

// dev server only. in production these would let any page on the user's own
// machine send requests with their cookies.
const LOCAL_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:4000'
];

function allowedOrigins() {
  const list = [
    process.env.CLIENT_URL,
    process.env.FRONTEND_URL,
    'https://schedulestaff.vercel.app',
    'https://schedulestaff.onrender.com'
  ];

  if (!isProduction) list.push(...LOCAL_ORIGINS);

  // drop the env vars that aren't set, and any trailing slash so the match works
  return list.filter(Boolean).map((origin) => origin.replace(/\/$/, ''));
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  return allowedOrigins().includes(origin.replace(/\/$/, ''));
}

const corsOptions = {
  origin: function (origin, callback) {
    // no origin header means curl, mobile apps or same-origin, so let it through
    if (!origin) return callback(null, true);

    if (isAllowedOrigin(origin)) return callback(null, true);

    // returning false (not throwing) keeps the response a clean CORS denial
    // instead of a 500
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Limit'],
  maxAge: 600
};

// isAllowedOrigin hangs off the middleware for the websocket check in trpcServer.js
module.exports = cors(corsOptions);
module.exports.isAllowedOrigin = isAllowedOrigin;
