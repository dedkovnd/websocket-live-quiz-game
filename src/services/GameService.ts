import { GameModel } from '../models/Game.js';
import { QuestionModel } from '../models/Question.js';
import { Question, Player } from '../types/index.js';

export class GameService {
  private games: Map<string, GameModel> = new Map();

  createGame(hostId: string, questionsData: Question[]): GameModel {
    const questions = questionsData.map(q => new QuestionModel(
      q.text,
      q.options,
      q.correctIndex,
      q.timeLimitSec
    ));
    
    const game = new GameModel(hostId, questions);
    this.games.set(game.id, game);
    return game;
  }

  getGameById(gameId: string): GameModel | undefined {
    return this.games.get(gameId);
  }

  getGameByCode(code: string): GameModel | undefined {
    for (const game of this.games.values()) {
      if (game.code === code) {
        return game;
      }
    }
    return undefined;
  }

  joinGame(code: string, player: Player): GameModel | null {
    const game = this.getGameByCode(code);
    if (game && game.status === 'waiting') {
      game.addPlayer(player);
      return game;
    }
    return null;
  }

  leaveGame(gameId: string, playerId: string): void {
    const game = this.games.get(gameId);
    if (game) {
      game.removePlayer(playerId);
      if (game.getPlayerCount() === 0 && game.status === 'waiting') {
        this.games.delete(gameId);
      }
    }
  }

  startGame(gameId: string, hostId: string): boolean {
    const game = this.games.get(gameId);
    if (game && game.hostId === hostId && game.status === 'waiting') {
      game.startGame();
      return true;
    }
    return false;
  }

  submitAnswer(gameId: string, playerId: string, questionIndex: number, answerIndex: number): boolean {
    const game = this.games.get(gameId);
    if (game && game.status === 'in_progress' && game.currentQuestion === questionIndex) {
      if (!game.answers.has(playerId)) {
        game.submitAnswer(playerId, answerIndex);
        return true;
      }
    }
    return false;
  }

  getGameState(gameId: string): any {
    const game = this.games.get(gameId);
    if (!game) return null;

    return {
      id: game.id,
      code: game.code,
      status: game.status,
      currentQuestion: game.currentQuestion,
      totalQuestions: game.getQuestionCount(),
      players: Array.from(game.players.values()).map(p => ({
        id: p.id,
        name: p.name,
        score: p.score
      }))
    };
  }

  getAllGames(): GameModel[] {
    return Array.from(this.games.values());
  }
}
