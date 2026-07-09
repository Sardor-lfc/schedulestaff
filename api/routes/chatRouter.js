const { initTRPC, TRPCError } = require("@trpc/server");
const { z } = require("zod");
const { observable } = require("@trpc/server/observable");
const Message = require("../models/Message");
const ChatRead = require("../models/ChatRead");
const User = require("../models/User");
const { can } = require("../config/roles");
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

// get the sender's name and role, falling back to the username
async function resolveSender(userId, fallbackUsername) {
  try {
    const user = await User.findById(userId).lean();
    if (user) {
      return {
        name: user.fullName || user.username || fallbackUsername || "Unknown",
        role: user.role || "employee",
      };
    }
  } catch {
    // ignore, we'll use the fallback below
  }
  return { name: fallbackUsername || "Unknown", role: "employee" };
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

      // employees can read the broadcast room but not post to it
      if (input.roomId === "broadcast-all" && !can(ctx.user.role, "chat.broadcast")) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only managers can broadcast to everyone",
        });
      }

      try {
        const sender = await resolveSender(ctx.user.id, ctx.user.username);

        // senderId always comes from the auth context, never the client
        const message = await Message.create({
          roomId: input.roomId,
          senderId: ctx.user.id,
          senderName: sender.name,
          senderRole: sender.role,
          text: input.text,
        });

        const messagePayload = {
          _id: message._id.toString(),
          roomId: message.roomId,
          senderId: message.senderId,
          senderName: message.senderName,
          senderRole: message.senderRole,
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

  // mark the room as read up to now
  markRead: protectedProcedure
    .input(z.object({ roomId: z.string().min(1) }))
    .mutation(async ({ input, ctx }) => {
      if (!userCanAccessRoom(ctx.user.id, input.roomId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your room" });
      }
      await ChatRead.findOneAndUpdate(
        { userId: ctx.user.id, roomId: input.roomId },
        { lastReadAt: new Date() },
        { upsert: true }
      );
      return { ok: true };
    }),

  // for the given rooms, count unread messages (newer than last read, not mine)
  getUnreadCounts: protectedProcedure
    .input(z.object({ roomIds: z.array(z.string()).max(200) }))
    .query(async ({ input, ctx }) => {
      const allowed = input.roomIds.filter((r) => userCanAccessRoom(ctx.user.id, r));
      if (allowed.length === 0) return {};

      const reads = await ChatRead.find({
        userId: ctx.user.id,
        roomId: { $in: allowed },
      }).lean();
      const lastReadByRoom = Object.fromEntries(reads.map((r) => [r.roomId, r.lastReadAt]));

      const counts = {};
      await Promise.all(
        allowed.map(async (roomId) => {
          const query = { roomId, senderId: { $ne: ctx.user.id } };
          const lastRead = lastReadByRoom[roomId];
          if (lastRead) query.createdAt = { $gt: lastRead };
          counts[roomId] = await Message.countDocuments(query);
        })
      );
      return counts;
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
