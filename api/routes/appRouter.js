const { initTRPC } = require("@trpc/server");
const { chatRouter } = require("./chatRouter");
const { boardRouter } = require("./boardRouter");
const { shiftCommentRouter } = require("./shiftCommentRouter");

const t = initTRPC.context().create();

const appRouter = t.router({
  chat: chatRouter,
  board: boardRouter,
  shiftComment: shiftCommentRouter,
});

module.exports = { appRouter };
