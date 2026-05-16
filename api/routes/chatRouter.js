const { initTRPC, TRPCError } = require("@trpc/server");
const { z } = require("zod");
const { observable } = require("@trpc/server/observable");
const Message = require("../models/Message");
const { publishMessage, subscribeToRoom } = require("../messagePubSub");

const t = initTRPC.context().create();

// only signed-in users can hit chat. anything that uses this middleware
// can rely on ctx.user being set
const requireAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  }
  return next({ ctx: { user: ctx.user } });
});

const protectedProcedure = t.procedure.use(requireAuth);

// rooms this user is allowed to read/write
// general and broadcast-all are public, dm-A-B requires the user to be A or B
function userCanAccessRoom(userId, roomId) {
  if (roomId === "general" || roomId === "broadcast-all") return true;
  if (roomId.startsWith("dm-")) {
    const parts = roomId.slice(3).split("-");
    return parts.includes(userId);
  }
  return false;
}

const chatRouter = t.router({
  getMessages: protectedProcedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
        limit: z.number().min(1).max(100).optional().default(50),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!userCanAccessRoom(ctx.user.id, input.roomId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your room" });
      }

      try {
        const messages = await Message.find({ roomId: input.roomId })
          .sort({ createdAt: 1 })
          .limit(input.limit)
          .lean();

        return messages;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch messages",
          cause: error,
        });
      }
    }),

  sendMessage: protectedProcedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
        text: z.string().min(1, "Message cannot be empty").max(5000, "Message too long"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!userCanAccessRoom(ctx.user.id, input.roomId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your room" });
      }

      try {
        // senderId always comes from the auth context, never the client
        const message = await Message.create({
          roomId: input.roomId,
          senderId: ctx.user.id,
          text: input.text,
        });

        const messagePayload = {
          _id: message._id.toString(),
          roomId: message.roomId,
          senderId: message.senderId,
          text: message.text,
          createdAt: message.createdAt,
        };

        publishMessage(input.roomId, messagePayload);

        return messagePayload;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send message",
          cause: error,
        });
      }
    }),

  onMessage: protectedProcedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
      })
    )
    .subscription(({ input, ctx }) => {
      if (!userCanAccessRoom(ctx.user.id, input.roomId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your room" });
      }

      return observable((emit) => {
        const unsubscribe = subscribeToRoom(input.roomId, (message) => {
          emit.next(message);
        });

        return () => {
          unsubscribe();
        };
      });
    }),
});

module.exports = { chatRouter };
