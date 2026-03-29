import { Question } from '../types/index.js';

export class QuestionModel implements Question {
  text: string;
  options: string[];
  correctIndex: number;
  timeLimitSec: number;

  constructor(text: string, options: string[], correctIndex: number, timeLimitSec: number) {
    this.text = text;
    this.options = options;
    this.correctIndex = correctIndex;
    this.timeLimitSec = timeLimitSec;
  }

  validate(): boolean {
    if (!this.text || this.text.trim().length === 0) return false;
    
    if (!this.options || this.options.length !== 4) return false;
    
    for (const option of this.options) {
      if (!option || option.trim().length === 0) return false;
    }
    
    if (this.correctIndex < 0 || this.correctIndex > 3) return false;
    
    if (this.timeLimitSec <= 0) return false;
    
    return true;
  }

  getOption(index: number): string | null {
    if (index >= 0 && index < this.options.length) {
      return this.options[index];
    }
    return null;
  }

  isCorrect(answerIndex: number): boolean {
    return answerIndex === this.correctIndex;
  }

  toJSON(): object {
    return {
      text: this.text,
      options: this.options,
      correctIndex: this.correctIndex,
      timeLimitSec: this.timeLimitSec
    };
  }

  static fromJSON(data: any): QuestionModel {
    return new QuestionModel(
      data.text,
      data.options,
      data.correctIndex,
      data.timeLimitSec
    );
  }

  static validateArray(questions: any[]): boolean {
    if (!Array.isArray(questions) || questions.length === 0) return false;
    
    for (const q of questions) {
      const question = new QuestionModel(
        q.text,
        q.options,
        q.correctIndex,
        q.timeLimitSec
      );
      if (!question.validate()) return false;
    }
    return true;
  }
}
