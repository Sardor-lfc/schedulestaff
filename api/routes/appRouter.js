const { initTRPC } = require("@trpc/server");
const { chatRouter } = require("./chatRouter");
const { boardRouter } = require("./boardRouter");

const t = initTRPC.context().create();

const appRouter = t.router({
  chat: chatRouter,
  board: boardRouter,
});

module.exports = { appRouter };
