import { describe, it, expect } from "vitest";
import { createSession, getCurrentCard, submitAnswer, getScore, isRoundComplete, isSessionComplete, getFailedCardIndices, advanceToNextCard, startNextRound, getRoundCards } from "../../../src/core/session.js";
import type { Card } from "../../../src/core/types.js";

const sampleCards: Card[] = [
  { question: "Q1", answer: "A1" },
  { question: "Q2", answer: "A2" },
  { question: "Q3", answer: "A3" },
];

describe("session", () => {
  describe("createSession", () => {
    it("creates a session with all cards", () => {
      const session = createSession(sampleCards);
      expect(session.cards).toEqual(sampleCards);
      expect(session.currentRound).toBe(1);
      expect(session.currentCardIndex).toBe(0);
      expect(session.roundResults).toEqual([]);
    });
  });

  describe("getCurrentCard", () => {
    it("returns the first card initially", () => {
      const session = createSession(sampleCards);
      const card = getCurrentCard(session);
      expect(card).toEqual(sampleCards[0]);
    });
  });

  describe("submitAnswer", () => {
    it("records a correct answer", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      expect(session.roundResults).toHaveLength(1);
      expect(session.roundResults[0]!.correct).toBe(true);
      expect(session.roundResults[0]!.userAnswer).toBe("A1");
      expect(session.roundResults[0]!.cardIndex).toBe(0);
    });

    it("records an incorrect answer", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "wrong");
      expect(session.roundResults[0]!.correct).toBe(false);
    });
  });

  describe("advanceToNextCard", () => {
    it("moves to the next card", () => {
      const session = createSession(sampleCards);
      advanceToNextCard(session);
      expect(session.currentCardIndex).toBe(1);
    });
  });

  describe("isRoundComplete", () => {
    it("returns false when round just started", () => {
      const session = createSession(sampleCards);
      expect(isRoundComplete(session)).toBe(false);
    });

    it("returns true when all cards in round have answers", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      advanceToNextCard(session);
      expect(isRoundComplete(session)).toBe(true);
    });
  });

  describe("getScore", () => {
    it("returns zero scores for empty results", () => {
      const session = createSession([]);
      const score = getScore(session);
      expect(score.total).toBe(0);
      expect(score.correct).toBe(0);
      expect(score.incorrect).toBe(0);
    });

    it("calculates correct and incorrect counts", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "wrong");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      const score = getScore(session);
      expect(score.total).toBe(3);
      expect(score.correct).toBe(2);
      expect(score.incorrect).toBe(1);
    });
  });

  describe("getFailedCardIndices", () => {
    it("returns indices of incorrect answers in round 1", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "wrong");
      advanceToNextCard(session);
      submitAnswer(session, "wrong2");
      const failed = getFailedCardIndices(session, 1);
      expect(failed).toEqual([1, 2]);
    });

    it("returns empty array when all correct", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      const failed = getFailedCardIndices(session, 1);
      expect(failed).toEqual([]);
    });
  });

  describe("isSessionComplete", () => {
    it("returns false for active session", () => {
      const session = createSession(sampleCards);
      expect(isSessionComplete(session)).toBe(false);
    });

    it("returns true when all cards correct in round 1 (no round 2 needed)", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      advanceToNextCard(session);
      expect(isSessionComplete(session)).toBe(true);
    });

    it("returns false when round 1 has failures (round 2 pending)", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "wrong");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      advanceToNextCard(session);
      expect(isSessionComplete(session)).toBe(false);
    });

    it("returns true when round 2 is complete", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "wrong1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "wrong3");
      advanceToNextCard(session);
      startNextRound(session);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      advanceToNextCard(session);
      expect(isSessionComplete(session)).toBe(true);
    });
  });

  describe("startNextRound", () => {
    it("increments round and resets card index", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      startNextRound(session);
      expect(session.currentRound).toBe(2);
      expect(session.currentCardIndex).toBe(0);
    });
  });

  describe("getRoundCards", () => {
    it("returns all cards for round 1", () => {
      const session = createSession(sampleCards);
      const cards = getRoundCards(session);
      expect(cards).toEqual(sampleCards);
    });

    it("returns only failed cards for round 2", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "wrong1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "wrong3");
      advanceToNextCard(session);
      startNextRound(session);
      const cards = getRoundCards(session);
      expect(cards).toEqual([sampleCards[0], sampleCards[2]]);
    });
  });

  describe("getScore across rounds", () => {
    it("accumulates results from both rounds", () => {
      const session = createSession(sampleCards);
      submitAnswer(session, "wrong1");
      advanceToNextCard(session);
      submitAnswer(session, "A2");
      advanceToNextCard(session);
      submitAnswer(session, "wrong3");
      advanceToNextCard(session);
      startNextRound(session);
      submitAnswer(session, "A1");
      advanceToNextCard(session);
      submitAnswer(session, "A3");
      advanceToNextCard(session);
      const score = getScore(session);
      expect(score.total).toBe(5);
      expect(score.correct).toBe(3);
      expect(score.incorrect).toBe(2);
    });
  });
});
