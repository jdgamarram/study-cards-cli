import { type Card, type Session } from "../../core/types.js";
import {
  advanceToNextCard,
  createSession,
  getCurrentCard,
  getFailedCardIndices,
  getScore,
  isRoundComplete,
  isSessionComplete,
  startNextRound,
  submitAnswer,
} from "../../core/session.js";

interface ActiveSession {
  session: Session;
  cards: Card[];
}

const sessions = new Map<string, ActiveSession>();

let nextSessionId = 1;

function getCardId(index: number): string {
  return `card-${index}`;
}

function parseCardIndex(cardId: string): number {
  const num = Number.parseInt(cardId.replace("card-", ""), 10);
  return Number.isNaN(num) ? -1 : num;
}

export interface StartSessionResult {
  sessionId: string;
  currentCard: { id: string; question: string; answer: string } | null;
  round: number;
  progress: { current: number; total: number };
}

export function handleStartSession(cards: Card[]): StartSessionResult {
  const session = createSession(cards);
  const sessionId = `session-${nextSessionId++}`;
  sessions.set(sessionId, { session, cards });

  const card = getCurrentCard(session);
  const roundCards = cards;
  const total = roundCards.length;

  return {
    sessionId,
    currentCard: card ? { id: getCardId(session.currentCardIndex), question: card.question, answer: "" } : null,
    round: session.currentRound,
    progress: { current: session.currentCardIndex + 1, total },
  };
}

export interface AnswerResult {
  correct: boolean;
  correctAnswer: string;
  userAnswer: string;
  feedback: string;
  currentCard: { id: string; question: string; answer: string } | null;
  round: number;
  roundComplete: boolean;
  progress: { current: number; total: number };
  sessionComplete: boolean;
}

export function handleSubmitAnswer(sessionId: string, cardId: string, answer: string): AnswerResult | { error: string; code: string } {
  const active = sessions.get(sessionId);
  if (!active) return { error: "sesión no encontrada", code: "NOT_FOUND" };

  const { session, cards } = active;
  const card = getCurrentCard(session);
  if (!card) return { error: "no hay carta actual", code: "NOT_FOUND" };

  const expectedCardIndex = parseCardIndex(cardId);
  if (expectedCardIndex !== getCardCurrentOriginalIndex(session)) {
    return { error: "carta incorrecta para esta sesión", code: "INVALID_CARD" };
  }

  const result = submitAnswer(session, answer);
  advanceToNextCard(session);

  const roundComplete = isRoundComplete(session);
  const complete = isSessionComplete(session);

  if (roundComplete && !complete) {
    const failed = getFailedCardIndices(session, 1);
    if (failed.length > 0) {
      startNextRound(session);
    }
  }

  const nextCard = getCurrentCard(session);
  const roundCards = session.currentRound === 1 ? cards : getFailedCardIndices(session, 1).map((i) => cards[i] as Card);
  const total = roundCards.length;

  return {
    correct: result.correct,
    correctAnswer: card.answer,
    userAnswer: result.userAnswer,
    feedback: result.correct ? "Correcto" : "Incorrecto",
    currentCard: nextCard ? { id: getCardId(getCardCurrentOriginalIndex(session)), question: nextCard.question, answer: "" } : null,
    round: session.currentRound,
    roundComplete,
    progress: { current: Math.min(session.currentCardIndex + 1, total), total },
    sessionComplete: complete,
  };
}

export interface SummaryResult {
  total: number;
  correct: number;
  incorrect: number;
  rounds: number;
  details: Array<{
    cardId: string;
    question: string;
    round1: boolean | null;
    round2: boolean | null;
  }>;
}

export function handleGetSummary(sessionId: string): SummaryResult | { error: string; code: string } {
  const active = sessions.get(sessionId);
  if (!active) return { error: "sesión no encontrada", code: "NOT_FOUND" };

  const { session, cards } = active;
  const score = getScore(session);

  const details = cards.map((card, i) => {
    const r1 = session.roundResults.find((r) => r.cardIndex === i && r.round === 1);
    const r2 = session.roundResults.find((r) => r.cardIndex === i && r.round === 2);
    return {
      cardId: getCardId(i),
      question: card.question,
      round1: r1?.correct ?? null,
      round2: r2?.correct ?? null,
    };
  });

  return {
    total: score.total,
    correct: score.correct,
    incorrect: score.incorrect,
    rounds: session.currentRound,
    details,
  };
}

function getCardCurrentOriginalIndex(session: Session): number {
  if (session.currentRound === 1) return session.currentCardIndex;
  const failedIndices = getFailedCardIndices(session, 1);
  const idx = failedIndices[session.currentCardIndex];
  return idx ?? 0;
}
