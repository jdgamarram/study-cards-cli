import { evaluate } from "./evaluator.js";
import type { Card, RoundResult, Session } from "./types.js";

export function createSession(cards: Card[]): Session {
  return {
    cards,
    roundResults: [],
    currentRound: 1,
    currentCardIndex: 0,
  };
}

export function getCurrentCard(session: Session): Card | null {
  const roundCards = getRoundCards(session);
  if (session.currentCardIndex >= roundCards.length) return null;
  return roundCards[session.currentCardIndex] as Card;
}

export function getRoundCards(session: Session): Card[] {
  if (session.currentRound === 1) return session.cards;

  const failedIndices = getFailedCardIndices(session, 1);
  return failedIndices.map((i) => session.cards[i] as Card);
}

export function submitAnswer(session: Session, userAnswer: string): RoundResult {
  const card = getCurrentCard(session);
  if (!card) throw new Error("No current card");

  const correct = evaluate(userAnswer, card.answer);
  const result: RoundResult = {
    cardIndex: getCurrentRoundCardIndex(session),
    round: session.currentRound,
    userAnswer,
    correct,
  };
  session.roundResults.push(result);
  return result;
}

function getCurrentRoundCardIndex(session: Session): number {
  if (session.currentRound === 1) return session.currentCardIndex;
  const failedIndices = getFailedCardIndices(session, 1);
  return failedIndices[session.currentCardIndex] as number;
}

export function advanceToNextCard(session: Session): void {
  session.currentCardIndex++;
}

export function isRoundComplete(session: Session): boolean {
  const roundCards = getRoundCards(session);
  return session.currentCardIndex >= roundCards.length;
}

export function isSessionComplete(session: Session): boolean {
  if (session.currentRound === 2) return isRoundComplete(session);
  if (!isRoundComplete(session)) return false;
  const failed = getFailedCardIndices(session, 1);
  if (failed.length === 0) return true;
  return false;
}

export function getScore(session: Session): { total: number; correct: number; incorrect: number } {
  const total = session.roundResults.length;
  const correct = session.roundResults.filter((r) => r.correct).length;
  return { total, correct, incorrect: total - correct };
}

export function getFailedCardIndices(session: Session, round: number): number[] {
  const roundResults = session.roundResults.filter((r) => r.round === round);
  const failedIndices = roundResults.filter((r) => !r.correct).map((r) => r.cardIndex);
  return [...new Set(failedIndices)];
}

export function startNextRound(session: Session): void {
  session.currentRound++;
  session.currentCardIndex = 0;
}
