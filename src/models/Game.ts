import { Game, Player } from '../types/index.js';
import { QuestionModel } from './Question.js';
import { v4 as uuidv4 } from 'uuid';

export class GameModel implements Game {
  id: string;
  code: string;
  hostId: string;
  questions: QuestionModel[];
  players: Map<string, Player>;
  currentQuestion: number;
  status: 'waiting' | 'in_progress' | 'finished';
  answers: Map<string, { answerIndex: number; timestamp: number }>;
  questionStartTime: number;

  constructor(hostId: string, questions: QuestionModel[]) {
    this.id = uuidv4();
    this.code = this.generateCode();
    this.hostId = hostId;
    this.questions = questions;
    this.players = new Map();
    this.currentQuestion = -1;
    this.status = 'waiting';
    this.answers = new Map();
    this.questionStartTime = 0;
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  addPlayer(player: Player): void {
    this.players.set(player.id, player);
  }

  removePlayer(playerId: string): boolean {
    return this.players.delete(playerId);
  }

  startGame(): void {
    this.status = 'in_progress';
    this.currentQuestion = 0;
    this.questionStartTime = Date.now();
    this.answers.clear();
  }

  submitAnswer(playerId: string, answerIndex: number): void {
    if (!this.answers.has(playerId)) {
      this.answers.set(playerId, {
        answerIndex,
        timestamp: Date.now()
      });
    }
  }

  isAllAnswered(): boolean {
    return this.answers.size === this.players.size;
  }

  getCurrentQuestion(): QuestionModel | null {
    if (this.currentQuestion >= 0 && this.currentQuestion < this.questions.length) {
      return this.questions[this.currentQuestion];
    }
    return null;
  }

  nextQuestion(): boolean {
    if (this.currentQuestion + 1 < this.questions.length) {
      this.currentQuestion++;
      this.questionStartTime = Date.now();
      this.answers.clear();
      return true;
    }
    this.status = 'finished';
    return false;
  }

  getQuestionCount(): number {
    return this.questions.length;
  }

  getPlayerCount(): number {
    return this.players.size;
  }

  hasPlayer(playerId: string): boolean {
    return this.players.has(playerId);
  }
}
