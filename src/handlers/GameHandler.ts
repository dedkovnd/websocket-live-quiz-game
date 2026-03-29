import WebSocket from 'ws';
import { GameService } from '../services/GameService.js';
import { PlayerService } from '../services/PlayerService.js';

export class GameHandler {
  constructor(
    private gameService: GameService,
    private playerService: PlayerService
  ) {}

  handleCreateGame(ws: WebSocket, data: any): void {
    const player = this.playerService.getPlayerBySocket(ws);
    if (!player) {
      this.sendError(ws, 'create_game', 'Not authenticated');
      return;
    }

    const { questions } = data;
    if (!this.validateQuestions(questions)) {
      this.sendError(ws, 'create_game', 'Invalid questions format');
      return;
    }

    const game = this.gameService.createGame(player.id, questions);
    
    this.sendResponse(ws, 'game_created', {
      gameId: game.id,
      code: game.code
    });
  }

  handleJoinGame(ws: WebSocket, data: any): void {
    const player = this.playerService.getPlayerBySocket(ws);
    if (!player) {
      this.sendError(ws, 'join_game', 'Not authenticated');
      return;
    }

    const { code } = data;
    const game = this.gameService.joinGame(code, player);
    
    if (!game) {
      this.sendError(ws, 'join_game', 'Game not found or already started');
      return;
    }

    this.sendResponse(ws, 'game_joined', {
      gameId: game.id
    });

    // Broadcast to all players in game
    this.broadcastToGame(game.id, 'player_joined', {
      playerName: player.name,
      playerCount: game.players.size
    });

    this.broadcastToGame(game.id, 'update_players', 
      Array.from(game.players.values()).map(p => ({
        name: p.name,
        index: p.id,
        score: p.score
      }))
    );
  }

  handleStartGame(ws: WebSocket, data: any): void {
    const player = this.playerService.getPlayerBySocket(ws);
    if (!player) return;

    const { gameId } = data;
    const success = this.gameService.startGame(gameId, player.id);
    
    if (success) {
      const game = this.gameService.getGameById(gameId);
      if (game) {
        this.sendFirstQuestion(gameId);
      }
    }
  }

  private sendFirstQuestion(gameId: string): void {
    const game = this.gameService.getGameById(gameId);
    if (!game) return;

    const question = game.getCurrentQuestion();
    if (question) {
      this.broadcastToGame(gameId, 'question', {
        questionNumber: game.currentQuestion + 1,
        totalQuestions: game.questions.length,
        text: question.text,
        options: question.options,
        timeLimitSec: question.timeLimitSec
      });
    }
  }

  private validateQuestions(questions: any[]): boolean {
    if (!Array.isArray(questions) || questions.length === 0) return false;
    
    for (const q of questions) {
      if (!q.text || !Array.isArray(q.options) || q.options.length !== 4) return false;
      if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) return false;
      if (typeof q.timeLimitSec !== 'number' || q.timeLimitSec <= 0) return false;
    }
    return true;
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

  private broadcastToGame(gameId: string, type: string, data: any): void {
    const game = this.gameService.getGameById(gameId);
    if (!game) return;

    const message = JSON.stringify({ type, data, id: 0 });
    game.players.forEach(player => {
      if (player.socket && player.socket.readyState === WebSocket.OPEN) {
        player.socket.send(message);
      }
    });
  }
}
