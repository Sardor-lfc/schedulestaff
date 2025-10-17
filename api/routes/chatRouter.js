const { initTRPC, TRPCError } = require("@trpc/server");
const { z } = require("zod");
const { observable } = require("@trpc/server/observable");
const Message = require("../models/Message");
const { publishMessage, subscribeToRoom } = require("../messagePubSub");

const t = initTRPC.create();

/**
 * Chat Router
 *
 * This router handles all chat-related operations:
 * 1. getMessages - Fetches historical messages for a room
 * 2. sendMessage - Creates a new message and broadcasts it
 * 3. onMessage - Real-time subscription for new messages in a room
 */
const chatRouter = t.router({
  /**
   * Get all messages for a specific room
   * Input: roomId (string)
   * Output: Array of messages sorted by creation time (oldest first)
   */
  getMessages: t.procedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
        limit: z.number().min(1).max(100).optional().default(50), // Limit messages returned
      })
    )
    .query(async ({ input }) => {
      try {
        // Fetch messages from MongoDB, sort by time, return as plain JS objects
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

  /**
   * Send a new message to a room
   * Input: { roomId, senderId, text }
   * Output: The created message
   *
   * This also broadcasts the message to all active subscribers in real-time
   */
  sendMessage: t.procedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
        senderId: z.string().min(1, "Sender ID is required"),
        text: z.string().min(1, "Message cannot be empty").max(5000, "Message too long"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Save message to database
        const message = await Message.create({
          roomId: input.roomId,
          senderId: input.senderId,
          text: input.text,
        });

        // Convert to plain object for broadcasting
        const messagePayload = {
          _id: message._id.toString(),
          roomId: message.roomId,
          senderId: message.senderId,
          text: message.text,
          createdAt: message.createdAt,
        };

        // Broadcast to all subscribers in this room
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

  /**
   * Real-time subscription for new messages in a specific room
   * Input: roomId (string)
   * Output: Stream of new messages as they arrive
   *
   * This uses WebSocket to push messages to clients in real-time
   */
  onMessage: t.procedure
    .input(
      z.object({
        roomId: z.string().min(1, "Room ID is required"),
      })
    )
    .subscription(({ input }) => {
      // Return an observable that emits when new messages arrive
      return observable((emit) => {
        // Subscribe to messages for this specific room
        const unsubscribe = subscribeToRoom(input.roomId, (message) => {
          // Push message to the client
          emit.next(message);
        });

        // Cleanup function called when client disconnects
        return () => {
          unsubscribe();
        };
      });
    }),
});

module.exports = { chatRouter };

