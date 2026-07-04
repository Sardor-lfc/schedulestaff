// lets the REST routes nudge the live board without touching pubsub directly.
// each manager gets their own room so an update only reaches their board.

const { publishMessage } = require('../messagePubSub');

function boardRoom(userId) {
  return `board-${userId}`;
}

// call after any change that affects coverage. the payload is ignored, it's
// just a ping and the subscription rebuilds the snapshot itself.
function publishBoardUpdate(userId) {
  if (!userId) return;
  publishMessage(boardRoom(String(userId)), { at: Date.now() });
}

module.exports = { publishBoardUpdate, boardRoom };
