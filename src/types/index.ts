import WebSocket from "ws";

export interface Player {
  id: string;
  name: string;
  password: string;
  score: number;
  socket: WebSocket;
}

export interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  timeLimitSec: number;
}

export interface Game {
  id: string;
  code: string;
  hostId: string;
  questions: Question[];
  players: Map<string, Player>;
  currentQuestion: number;
  status: 'waiting' | 'in_progress' | 'finished';
  answers: Map<string, { answerIndex: number; timestamp: number }>;
  questionStartTime: number;
}

export interface WebSocketMessage {
  type: string;
  data: any;
  id: number;
}

export interface PlayerAnswer {
  gameId: string;
  questionIndex: number;
  answerIndex: number;
}
