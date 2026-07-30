const express = require("express");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const { createExpressMiddleware } = require("@trpc/server/adapters/express");
const { applyWSSHandler } = require("@trpc/server/adapters/ws");
const { WebSocketServer } = require("ws");
const corsMiddleware = require("./config/cors");
const { isAllowedOrigin } = corsMiddleware;
const { appRouter } = require("./routes/appRouter");
const { JWT_SECRET } = require("./config/constants");
const User = require("./models/User");

const WS_PORT = process.env.TRPC_WS_PORT || 3002;
const HTTP_PORT = process.env.TRPC_HTTP_PORT || 3001;

// 1mb is plenty, the biggest thing here is a chat message capped at 5000 chars
const MAX_WS_PAYLOAD = 1024 * 1024;

// null when there's no cookie or the token is bad, the procedure decides what to do.
// role comes off the record, not the token, so a 30 day token can't keep an old one.
async function getUserFromCookieHeader(cookieHeader) {
  if (!cookieHeader) return null;
  try {
    const cookies = cookie.parse(cookieHeader);
    const token = cookies.token;
    if (!token) return null;

    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id).select('username role passwordChangedAt').lean();
    if (!user) return null;

    if (user.passwordChangedAt && decoded.iat) {
      const changedAt = Math.floor(new Date(user.passwordChangedAt).getTime() / 1000);
      if (decoded.iat < changedAt) return null;
    }

    return { id: String(user._id), username: user.username, role: user.role };
  } catch (err) {
    return null;
  }
}

function createTRPCHttpServer() {
  const app = express();

  // same allowlist as the main api so the two can't drift apart
  app.use(corsMiddleware);

  app.use(
    '/trpc',
    createExpressMiddleware({
      router: appRouter,
      createContext: async ({ req }) => ({
        user: await getUserFromCookieHeader(req.headers.cookie),
      }),
    })
  );

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'tRPC HTTP Server' });
  });

  const server = app.listen(HTTP_PORT, () => {
    console.log(`tRPC HTTP server listening on http://localhost:${HTTP_PORT}`);
  });

  return server;
}

function createTRPCWebSocketServer() {
  // browsers don't apply the same origin policy to websockets but they do send our
  // cookie, so any page could open a socket as the logged in user and read the chat.
  const wss = new WebSocketServer({
    port: WS_PORT,
    maxPayload: MAX_WS_PAYLOAD,
    verifyClient: ({ origin }, done) => {
      // no origin header means it isn't a browser, so there's no cookie to abuse
      if (!origin || isAllowedOrigin(origin)) return done(true);
      console.warn(`[trpc] refused websocket from origin ${origin}`);
      done(false, 403, 'Origin not allowed');
    }
  });

  const handler = applyWSSHandler({
    wss,
    router: appRouter,
    createContext: async ({ req }) => ({
      user: await getUserFromCookieHeader(req.headers.cookie),
    }),
  });

  console.log(`tRPC WebSocket server listening on ws://localhost:${WS_PORT}`);

  process.on("SIGTERM", () => {
    console.log("Shutting down WebSocket server...");
    handler.broadcastReconnectNotification();
    wss.close();
  });

  return { wss, handler };
}

function startTRPCServers() {
  createTRPCHttpServer();
  createTRPCWebSocketServer();
}

module.exports = {
  startTRPCServers,
  createTRPCHttpServer,
  createTRPCWebSocketServer
};
