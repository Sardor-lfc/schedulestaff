// lets the REST routes nudge the live board without touching pubsub directly.
// each manager gets their own room so an update only reaches their board.

const { publishMessage } = require('../messagePubSub');
const cache = require('./cache');

function boardRoom(userId) {
  return `board-${userId}`;
}

// call after any change that affects coverage. the payload is ignored, it's
// just a ping and the subscription rebuilds the snapshot itself.
async function publishBoardUpdate(userId) {
  if (!userId) return;
  await cache.invalidate('board', String(userId));
  publishMessage(boardRoom(String(userId)), { at: Date.now() });
}

module.exports = { publishBoardUpdate, boardRoom };
