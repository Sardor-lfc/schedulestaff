const EventEmitter = require("eventemitter3");

const emitter = new EventEmitter();

function publishMessage(roomId, message) {
  emitter.emit(`message:${roomId}`, message);
}

function subscribeToRoom(roomId, callback) {
  const eventName = `message:${roomId}`;
  emitter.on(eventName, callback);

  return () => {
    emitter.off(eventName, callback);
  };
}

module.exports = {
  emitter,
  publishMessage,
  subscribeToRoom
};
