import { createTRPCClient, createWSClient, wsLink, httpBatchLink, splitLink } from "@trpc/client";

// websocket for real-time subscriptions (chat messages etc)
const wsClient = createWSClient({
  url: "ws://localhost:3002",
  onOpen: () => console.log("WebSocket connected"),
  onClose: () => console.log("WebSocket disconnected"),
});

// subscriptions go through websocket, everything else uses http
export const trpcClient = createTRPCClient<any>({
  links: [
    splitLink({
      condition: (op) => op.type === "subscription",
      true: wsLink({ client: wsClient }),
      false: httpBatchLink({
        url: "http://localhost:3001/trpc",
        headers: () => ({}),
      }),
    }),
  ],
});

// call this on logout or app unmount
export function closeTRPCConnections() {
  wsClient.close();
}
