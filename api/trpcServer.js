const express = require("express");
const { createExpressMiddleware } = require("@trpc/server/adapters/express");
const { applyWSSHandler } = require("@trpc/server/adapters/ws");
const { WebSocketServer } = require("ws");
const { appRouter } = require("./routes/appRouter");
const cors = require("cors");

/**

 */

const WS_PORT = 3002;
const HTTP_PORT = 3001;

/**
 * This handles getMessages and sendMessage procedures
 */
function createTRPCHttpServer() {
  const app = express();

  // Enable CORS for all routes
  app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }));

  // Add tRPC middleware
  app.use(
    '/trpc',
    createExpressMiddleware({
      router: appRouter,
      createContext: () => ({}), // Add auth context here if needed
    })
  );

  // Add a simple health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'tRPC HTTP Server' });
  });

  const server = app.listen(HTTP_PORT, () => {
    console.log(`tRPC HTTP server listening on http://localhost:${HTTP_PORT}`);
  });

  return server;
}

/**
 * Create WebSocket server for subscriptions
 * This handles the onMessage subscription for real-time updates
 */
function createTRPCWebSocketServer() {
  const wss = new WebSocketServer({ port: WS_PORT });

  const handler = applyWSSHandler({
    wss,
    router: appRouter,
    createContext: () => ({}), // Add auth context here if needed
  });

  console.log(`tRPC WebSocket server listening on ws://localhost:${WS_PORT}`);

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("Shutting down WebSocket server...");
    handler.broadcastReconnectNotification();
    wss.close();
  });

  return { wss, handler };
}

/**
 * Start both servers
 * Call this from your main server.js file
 */
function startTRPCServers() {
  createTRPCHttpServer();
  createTRPCWebSocketServer();
}

module.exports = {
  startTRPCServers,
  createTRPCHttpServer,
  createTRPCWebSocketServer
};
