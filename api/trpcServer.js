const express = require("express");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const { createExpressMiddleware } = require("@trpc/server/adapters/express");
const { applyWSSHandler } = require("@trpc/server/adapters/ws");
const { WebSocketServer } = require("ws");
const cors = require("cors");
const { appRouter } = require("./routes/appRouter");
const { JWT_SECRET } = require("./config/constants");

const WS_PORT = 3002;
const HTTP_PORT = 3001;

// pull the user id out of the cookie if its there
// returns null when no cookie or token is bad - the procedure decides what to do
function getUserFromCookieHeader(cookieHeader) {
  if (!cookieHeader) return null;
  try {
    const cookies = cookie.parse(cookieHeader);
    const token = cookies.token;
    if (!token) return null;
    const decoded = jwt.verify(token, JWT_SECRET);
    return { id: String(decoded.id), username: decoded.username, role: decoded.role };
  } catch (err) {
    return null;
  }
}

function createTRPCHttpServer() {
  const app = express();

  app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }));

  app.use(
    '/trpc',
    createExpressMiddleware({
      router: appRouter,
      createContext: ({ req }) => ({
        user: getUserFromCookieHeader(req.headers.cookie),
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
  const wss = new WebSocketServer({ port: WS_PORT });

  const handler = applyWSSHandler({
    wss,
    router: appRouter,
    createContext: ({ req }) => ({
      user: getUserFromCookieHeader(req.headers.cookie),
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
