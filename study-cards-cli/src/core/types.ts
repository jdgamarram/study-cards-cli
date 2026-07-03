export interface Card {
  question: string;
  answer: string;
}

export interface RoundResult {
  cardIndex: number;
  round: number;
  userAnswer: string;
  correct: boolean;
}

export interface Session {
  cards: Card[];
  roundResults: RoundResult[];
  currentRound: number;
  currentCardIndex: number;
}

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}
