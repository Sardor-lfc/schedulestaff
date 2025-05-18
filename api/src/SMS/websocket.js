const { WebSocket, WebSocketServer } = require('ws');

let sockets = [];

function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    console.log('New WebSocket connection established');
    sockets.push(ws);
    
    ws.on("close", () => {
      console.log('WebSocket connection closed');
      sockets = sockets.filter(s => s !== ws);
    });

    // Send initial connection confirmation
    ws.send(JSON.stringify({
      type: 'connection',
      message: 'Connected to SMS command system'
    }));
  });
}

function broadcast(data) {
  sockets.forEach(s => {
    if (s.readyState === WebSocket.OPEN) {
      try {
        s.send(JSON.stringify(data));
      } catch (error) {
        console.error('Error broadcasting to socket:', error);
      }
    }
  });
}

module.exports = {
  setupWebSocket,
  broadcast
}; 