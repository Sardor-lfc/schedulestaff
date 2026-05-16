const { initTRPC } = require("@trpc/server");
const { chatRouter } = require("./chatRouter");

const t = initTRPC.context().create();

const appRouter = t.router({
  chat: chatRouter,
});

module.exports = { appRouter };
