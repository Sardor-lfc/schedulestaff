import { createTRPCClient, createWSClient, wsLink, httpBatchLink, splitLink } from "@trpc/client";

/**
 * tRPC Client Setup
 *
 * This configures the frontend to communicate with the tRPC backend.
 * It uses two connections:
 * 1. HTTP connection for queries/mutations (getMessages, sendMessage)
 * 2. WebSocket connection for subscriptions (onMessage)
 */

// Create WebSocket client for subscriptions
const wsClient = createWSClient({
  url: "ws://localhost:3002", // WebSocket server from trpcServer.ts
  onOpen: () => console.log("WebSocket connected"),
  onClose: () => console.log("WebSocket disconnected"),
});

/**
 * Main tRPC client
 * This gives you type-safe access to all your backend procedures
 */
export const trpcClient = createTRPCClient<any>({
  links: [
    // Split traffic based on operation type
    splitLink({
      // Use WebSocket for subscriptions
      condition: (op) => op.type === "subscription",
      true: wsLink({
        client: wsClient,
      }),
      // Use HTTP for everything else (queries and mutations)
      false: httpBatchLink({
        url: "http://localhost:3001/trpc", // HTTP server from trpcServer.js (Express endpoint)
        headers: () => {
          // Add auth headers here if needed
          return {};
        },
      }),
    }),
  ],
});

/**
 * Cleanup function
 * Call this when unmounting the app or logging out
 */
export function closeTRPCConnections() {
  wsClient.close();
}
