const { initTRPC, TRPCError } = require("@trpc/server");
const { observable } = require("@trpc/server/observable");
const { buildBoard } = require("../services/board");
const { subscribeToRoom } = require("../messagePubSub");
const { boardRoom } = require("../services/boardEvents");

const t = initTRPC.context().create();

const requireAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  }
  return next({ ctx: { user: ctx.user } });
});

const protectedProcedure = t.procedure.use(requireAuth);

const boardRouter = t.router({
  // one-shot snapshot, used to paint the board on load
  get: protectedProcedure.query(async ({ ctx }) => {
    return buildBoard(ctx.user.id);
  }),

  // pushes a fresh snapshot whenever this manager's shifts change. emits once
  // right away so the client always starts from current data.
  onUpdate: protectedProcedure.subscription(({ ctx }) => {
    return observable((emit) => {
      let closed = false;

      const send = async () => {
        try {
          const board = await buildBoard(ctx.user.id);
          if (!closed) emit.next(board);
        } catch (err) {
          if (!closed) emit.error(err);
        }
      };

      send();
      const unsubscribe = subscribeToRoom(boardRoom(ctx.user.id), send);

      return () => {
        closed = true;
        unsubscribe();
      };
    });
  }),
});

module.exports = { boardRouter };
