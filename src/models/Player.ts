import WebSocket from 'ws';
import { Player } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export class PlayerModel implements Player {
  id: string;
  name: string;
  password: string;
  score: number;
  socket: WebSocket;

  constructor(name: string, password: string, socket: WebSocket) {
    this.id = uuidv4();
    this.name = name;
    this.password = password;
    this.score = 0;
    this.socket = socket;
  }

  addPoints(points: number): void {
    this.score += points;
  }

  resetScore(): void {
    this.score = 0;
  }
}
