import WebSocket, { WebSocketServer } from 'ws';
import { config } from 'dotenv';
import { GameService } from './services/GameService.js';
import { PlayerService } from './services/PlayerService.js';
import { AuthHandler } from './handlers/AuthHandler.js';
import { GameHandler } from './handlers/GameHandler.js';
import { WebSocketMessage } from './types/index.js';

config();

const PORT = parseInt(process.env.PORT || '8080', 10);

export const createServer = () => {
  const wss = new WebSocketServer({ port: PORT });
  const gameService = new GameService();
  const playerService = new PlayerService();
  const authHandler = new AuthHandler(playerService);
  const gameHandler = new GameHandler(gameService, playerService);

  wss.on('connection', (ws: WebSocket) => {
    console.log('New client connected');

    ws.on('message', (data: WebSocket.Data) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'reg':
            authHandler.handleRegister(ws, message.data);
            break;
          case 'login':
            authHandler.handleLogin(ws, message.data);
            break;
          case 'create_game':
            gameHandler.handleCreateGame(ws, message.data);
            break;
          case 'join_game':
            gameHandler.handleJoinGame(ws, message.data);
            break;
          case 'start_game':
            gameHandler.handleStartGame(ws, message.data);
            break;
          default:
            ws.send(JSON.stringify({
              type: 'error',
              data: { error: true, errorText: 'Unknown command' },
              id: 0
            }));
        }
      } catch (error) {
        console.error('Error processing message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          data: { error: true, errorText: 'Invalid message format' },
          id: 0
        }));
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
      const player = playerService.getPlayerBySocket(ws);
      if (player) {
        playerService.removePlayer(ws);
      }
    });
  });

  console.log(`WebSocket server is running on port ${PORT}`);
  return wss;
};
