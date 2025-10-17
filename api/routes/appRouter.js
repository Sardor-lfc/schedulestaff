const { initTRPC } = require("@trpc/server");
const { chatRouter } = require("./chatRouter");

const t = initTRPC.create();

const appRouter = t.router({
  chat: chatRouter,
  // ...your other routers
});

module.exports = { appRouter };
