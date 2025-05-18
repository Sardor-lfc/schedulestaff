import { WebSocket, WebSocketServer } from 'ws';
import { Server } from 'http';

let sockets: WebSocket[] = [];

function setupWebSocket(server: Server): void {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws: WebSocket) => {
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

interface BroadcastData {
  type: string;
  message?: string;
  from?: string;
  action?: any;
  timestamp?: string;
}

function broadcast(data: BroadcastData): void {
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

export {
  setupWebSocket,
  broadcast
};
