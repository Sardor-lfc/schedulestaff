import { createTRPCClient, createWSClient, wsLink, httpBatchLink, splitLink } from "@trpc/client";

const wsClient = createWSClient({
  url: "ws://localhost:3002",
});

export const trpcClient = createTRPCClient<any>({
  links: [
    splitLink({
      condition: (op) => op.type === "subscription",
      true: wsLink({ client: wsClient }),
      false: httpBatchLink({
        url: "http://localhost:3001/trpc",
      }),
    }),
  ],
});
