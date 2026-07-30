const { initTRPC, TRPCError } = require("@trpc/server");
const { z } = require("zod");
const { observable } = require("@trpc/server/observable");
const mongoose = require("mongoose");
const ShiftComment = require("../models/shiftComment");
const Shift = require("../models/shift");
const Employee = require("../models/employee");
const User = require("../models/User");
const Notification = require("../models/notification");
const { can } = require("../config/roles");
const { publishMessage, subscribeToRoom } = require("../messagePubSub");

const t = initTRPC.context().create();

const requireAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  }
  return next({ ctx: { user: ctx.user } });
});

const protectedProcedure = t.procedure.use(requireAuth);

// one room per shift, so a subscriber only gets that shift's comments
function commentRoom(shiftId) {
  return `shift-comments:${shiftId}`;
}

// load the shift and make sure it's this account's. throws otherwise.
async function loadOwnedShift(shiftId, userId) {
  if (!mongoose.Types.ObjectId.isValid(shiftId)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Bad shift id" });
  }
  const shift = await Shift.findById(shiftId).lean();
  if (!shift || String(shift.userId) !== String(userId)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Not your shift" });
  }
  return shift;
}

// keep only ids on this account: the owner, or an employee record with a login
async function allowedMentions(mentions, ownerId) {
  const ids = [...new Set(mentions.filter((id) => mongoose.Types.ObjectId.isValid(id)))];
  if (ids.length === 0) return [];

  const linked = await Employee.find({
    userId: ownerId,
    linkedUserId: { $in: ids }
  }).select('linkedUserId').lean();

  const allowed = new Set(linked.map((e) => String(e.linkedUserId)));
  allowed.add(String(ownerId));

  return ids.filter((id) => allowed.has(String(id)));
}

const shiftCommentRouter = t.router({
  list: protectedProcedure
    .input(z.object({ shiftId: z.string().min(1) }))
    .query(async ({ input, ctx }) => {
      await loadOwnedShift(input.shiftId, ctx.user.id);
      return ShiftComment.find({ shiftId: input.shiftId })
        .sort({ createdAt: 1 })
        .lean();
    }),

  add: protectedProcedure
    .input(
      z.object({
        shiftId: z.string().min(1),
        text: z.string().min(1, "Comment cannot be empty").max(2000, "Comment too long"),
        isIssue: z.boolean().optional().default(false),
        mentions: z.array(z.string()).max(20).optional().default([]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const shift = await loadOwnedShift(input.shiftId, ctx.user.id);

      const author = await User.findById(ctx.user.id).lean();
      const authorName = author?.fullName || author?.username || ctx.user.username || "Unknown";
      const authorRole = author?.role || "employee";

      // a mention notifies that person, with the shift date and comment text in it
      const validMentions = await allowedMentions(input.mentions, shift.userId);

      const comment = await ShiftComment.create({
        shiftId: input.shiftId,
        userId: shift.userId,
        authorId: ctx.user.id,
        authorName,
        authorRole,
        text: input.text,
        isIssue: input.isIssue,
        mentions: validMentions,
      });

      const payload = comment.toObject();
      publishMessage(commentRoom(input.shiftId), payload);

      // tell the owner and anyone mentioned, but not the person who wrote it
      const recipients = new Set(
        [String(shift.userId), ...validMentions].filter(
          (id) => id !== String(ctx.user.id)
        )
      );
      if (input.isIssue || validMentions.length > 0) {
        const title = input.isIssue
          ? `Issue raised on ${shift.title}'s shift`
          : `You were mentioned on ${shift.title}'s shift`;
        const message = `${authorName} on the ${shift.date} shift: "${input.text.slice(0, 140)}"`;
        await Promise.all(
          [...recipients].map((rid) =>
            Notification.create({
              userId: rid,
              type: "shift_comment",
              title,
              message,
              relatedType: "shift",
              relatedId: shift._id,
            })
          )
        );
      }

      return payload;
    }),

  resolve: protectedProcedure
    .input(z.object({ commentId: z.string().min(1), resolved: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      // anyone can raise an issue, only managers/admins close it
      if (!can(ctx.user.role, "comments.resolve")) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only managers can resolve issues",
        });
      }
      if (!mongoose.Types.ObjectId.isValid(input.commentId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bad comment id" });
      }
      const comment = await ShiftComment.findById(input.commentId);
      if (!comment || String(comment.userId) !== String(ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your comment" });
      }
      comment.resolved = input.resolved;
      comment.resolvedAt = input.resolved ? new Date() : undefined;
      comment.resolvedBy = input.resolved ? ctx.user.id : undefined;
      await comment.save();

      const payload = comment.toObject();
      publishMessage(commentRoom(String(comment.shiftId)), payload);
      return payload;
    }),

  onUpdate: protectedProcedure
    .input(z.object({ shiftId: z.string().min(1) }))
    .subscription(async ({ input, ctx }) => {
      // check it's their shift before streaming
      await loadOwnedShift(input.shiftId, ctx.user.id);
      return observable((emit) => {
        const unsubscribe = subscribeToRoom(commentRoom(input.shiftId), (comment) => {
          emit.next(comment);
        });
        return () => unsubscribe();
      });
    }),
});

module.exports = { shiftCommentRouter };
