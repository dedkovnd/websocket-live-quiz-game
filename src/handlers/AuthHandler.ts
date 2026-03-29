import WebSocket from 'ws';
import { PlayerService } from '../services/PlayerService.js';

export class AuthHandler {
  constructor(private playerService: PlayerService) {}

  handleRegister(ws: WebSocket, data: any): void {
    const { name, password } = data;
    
    if (!name || !password) {
      this.sendError(ws, 'reg', 'Name and password are required');
      return;
    }

    const player = this.playerService.register(name, password, ws);
    
    this.sendResponse(ws, 'reg', {
      name: player.name,
      index: player.id,
      error: false,
      errorText: ''
    });
  }

  handleLogin(ws: WebSocket, data: any): void {
    const { name, password } = data;
    
    if (!name || !password) {
      this.sendError(ws, 'reg', 'Name and password are required');
      return;
    }

    const player = this.playerService.login(name, password, ws);
    
    if (player) {
      this.sendResponse(ws, 'reg', {
        name: player.name,
        index: player.id,
        error: false,
        errorText: ''
      });
    } else {
      this.sendError(ws, 'reg', 'Invalid name or password');
    }
  }

  private sendResponse(ws: WebSocket, type: string, data: any): void {
    ws.send(JSON.stringify({
      type,
      data,
      id: 0
    }));
  }

  private sendError(ws: WebSocket, type: string, errorText: string): void {
    ws.send(JSON.stringify({
      type,
      data: {
        error: true,
        errorText
      },
      id: 0
    }));
  }
}
