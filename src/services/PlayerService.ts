import { PlayerModel } from '../models/Player.js';

export class PlayerService {
  private players: Map<string, PlayerModel> = new Map();
  private sessions: Map<string, PlayerModel> = new Map();

  register(name: string, password: string, socket: any): PlayerModel {
    const existingPlayer = this.findByName(name);
    if (existingPlayer) {
      return existingPlayer;
    }

    const player = new PlayerModel(name, password, socket);
    this.players.set(player.id, player);
    this.sessions.set(socket, player);
    return player;
  }

  login(name: string, password: string, socket: any): PlayerModel | null {
    const player = this.findByName(name);
    if (player && player.password === password) {
      player.socket = socket;
      this.sessions.set(socket, player);
      return player;
    }
    return null;
  }

  findByName(name: string): PlayerModel | undefined {
    for (const player of this.players.values()) {
      if (player.name === name) {
        return player;
      }
    }
    return undefined;
  }

  getPlayerBySocket(socket: any): PlayerModel | undefined {
    return this.sessions.get(socket);
  }

  removePlayer(socket: any): void {
    const player = this.sessions.get(socket);
    if (player) {
      this.sessions.delete(socket);
    }
  }

  updatePlayerScore(playerId: string, points: number): void {
    const player = this.players.get(playerId);
    if (player) {
      player.addPoints(points);
    }
  }
}
