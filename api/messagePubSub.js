const EventEmitter = require("eventemitter3");

const emitter = new EventEmitter();

/**
 * Publish a new message to all subscribers in a room
 * @param roomId - The room to publish to
 * @param message - The message to broadcast
 */
function publishMessage(roomId, message) {
  // Emit event with roomId as the event name so subscribers can filter by room
  emitter.emit(`message:${roomId}`, message);
}

/**
 * Subscribe to messages in a specific room
 * @param roomId - The room to subscribe to
 * @param callback - Function to call when new messages arrive
 * @returns Unsubscribe function
 */
function subscribeToRoom(roomId, callback) {
  const eventName = `message:${roomId}`;
  emitter.on(eventName, callback);

  // Return cleanup function
  return () => {
    emitter.off(eventName, callback);
  };
}

module.exports = {
  emitter,
  publishMessage,
  subscribeToRoom
};
