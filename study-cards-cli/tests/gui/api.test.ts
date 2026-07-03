import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type ServerInstance, startServer } from "../../src/gui/server.js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const fixturesDir = resolve(__dirname, "../../test-fixtures");

describe("GUI Card API", () => {
  let server: ServerInstance;
  let baseUrl: string;

  beforeAll(async () => {
    server = await startServer({
      filePath: resolve(fixturesDir, "sample-questions.md"),
      openBrowser: false,
    });
    baseUrl = server.url;
  });

  afterAll(() => {
    server.close();
  });

  it("returns all cards from GET /api/cards", async () => {
    const res = await fetch(`${baseUrl}/api/cards`);
    expect(res.status).toBe(200);
    const data = await res.json() as {
      cards: Array<{ id: string; question: string; answer: string }>;
      cardCount: number;
      filePath: string;
    };
    expect(data.cardCount).toBe(3);
    expect(data.cards).toHaveLength(3);
    expect(data.cards[0]).toEqual({
      id: "card-0",
      question: "What is the capital of France?",
      answer: "Paris",
    });
    expect(data.cards[1]).toEqual({
      id: "card-1",
      question: "What is 2 + 2?",
      answer: "4",
    });
    expect(data.cards[2]).toEqual({
      id: "card-2",
      question: "What language runs in Node.js?",
      answer: "JavaScript",
    });
    expect(data.filePath).toContain("sample-questions.md");
  });
});

describe("GUI Card CRUD API", () => {
  let server: ServerInstance;
  let baseUrl: string;
  const tmpFile = resolve(fixturesDir, ".tmp-crud-test.md");

  beforeAll(async () => {
    // Write initial cards to temp file
    const fs = await import("node:fs");
    fs.writeFileSync(tmpFile, "## Q1\nA1\n\n## Q2\nA2\n", "utf-8");
    server = await startServer({
      filePath: tmpFile,
      openBrowser: false,
    });
    baseUrl = server.url;
  });

  afterAll(async () => {
    server.close();
    const fs = await import("node:fs");
    try { fs.unlinkSync(tmpFile); } catch { /* ignore */ }
  });

  it("creates a new card via POST /api/cards", async () => {
    const res = await fetch(`${baseUrl}/api/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Q3", answer: "A3" }),
    });
    expect(res.status).toBe(201);
    const card = await res.json() as { id: string; question: string; answer: string };
    expect(card.id).toBe("card-2");
    expect(card.question).toBe("Q3");
    expect(card.answer).toBe("A3");

    // Verify persistence
    const getRes = await fetch(`${baseUrl}/api/cards`);
    const data = await getRes.json() as { cards: Array<{ id: string }>; cardCount: number };
    expect(data.cardCount).toBe(3);
  });

  it("updates a card via PUT /api/cards/:id", async () => {
    const res = await fetch(`${baseUrl}/api/cards/card-0`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Q1 Updated", answer: "A1 Updated" }),
    });
    expect(res.status).toBe(200);
    const card = await res.json() as { id: string; question: string; answer: string };
    expect(card.question).toBe("Q1 Updated");
    expect(card.answer).toBe("A1 Updated");
  });

  it("returns 404 when updating non-existent card", async () => {
    const res = await fetch(`${baseUrl}/api/cards/card-99`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "X", answer: "Y" }),
    });
    expect(res.status).toBe(404);
  });

  it("deletes a card via DELETE /api/cards/:id", async () => {
    const res = await fetch(`${baseUrl}/api/cards/card-1`, { method: "DELETE" });
    expect(res.status).toBe(200);
    const result = await res.json() as { deleted: boolean };
    expect(result.deleted).toBe(true);

    // Verify persistence
    const getRes = await fetch(`${baseUrl}/api/cards`);
    const data = await getRes.json() as { cards: Array<{ id: string }>; cardCount: number };
    expect(data.cardCount).toBe(2); // Q1 Updated + Q3 remain
  });

  it("returns 404 when deleting non-existent card", async () => {
    const res = await fetch(`${baseUrl}/api/cards/card-99`, { method: "DELETE" });
    expect(res.status).toBe(404);
  });

  it("rejects invalid JSON in POST", async () => {
    const res = await fetch(`${baseUrl}/api/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    });
    expect(res.status).toBe(400);
  });
});

describe("GUI Session API", () => {
  let server: ServerInstance;
  let baseUrl: string;

  beforeAll(async () => {
    server = await startServer({
      filePath: resolve(fixturesDir, "sample-questions.md"),
      openBrowser: false,
    });
    baseUrl = server.url;
  });

  afterAll(() => {
    server.close();
  });

  it("starts a session and returns the first card", async () => {
    const res = await fetch(`${baseUrl}/api/session/start`, { method: "POST" });
    expect(res.status).toBe(200);
    const data = await res.json() as {
      sessionId: string;
      currentCard: { id: string; question: string; answer: string };
      round: number;
      progress: { current: number; total: number };
    };
    expect(data.sessionId).toBeDefined();
    expect(data.currentCard.question).toBe("What is the capital of France?");
    expect(data.currentCard.answer).toBe(""); // answer hidden
    expect(data.round).toBe(1);
    expect(data.progress).toEqual({ current: 1, total: 3 });
  });

  it("submits a correct answer and returns feedback", async () => {
    const sessionRes = await fetch(`${baseUrl}/api/session/start`, { method: "POST" });
    const sessionData = await sessionRes.json() as { sessionId: string };

    const answerRes = await fetch(`${baseUrl}/api/session/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sessionData.sessionId, cardId: "card-0", answer: "Paris" }),
    });
    expect(answerRes.status).toBe(200);
    const answerData = await answerRes.json() as {
      correct: boolean;
      correctAnswer: string;
      feedback: string;
      sessionComplete: boolean;
    };
    expect(answerData.correct).toBe(true);
    expect(answerData.correctAnswer).toBe("Paris");
    expect(answerData.feedback).toBe("Correcto");
    expect(answerData.sessionComplete).toBe(false);
  });

  it("submits an incorrect answer and returns feedback", async () => {
    const sessionRes = await fetch(`${baseUrl}/api/session/start`, { method: "POST" });
    const sessionData = await sessionRes.json() as { sessionId: string };

    const answerRes = await fetch(`${baseUrl}/api/session/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sessionData.sessionId, cardId: "card-0", answer: "London" }),
    });
    expect(answerRes.status).toBe(200);
    const answerData = await answerRes.json() as {
      correct: boolean;
      correctAnswer: string;
      feedback: string;
    };
    expect(answerData.correct).toBe(false);
    expect(answerData.correctAnswer).toBe("Paris");
    expect(answerData.feedback).toBe("Incorrecto");
  });

  it("returns summary after completing all rounds", async () => {
    const sessionRes = await fetch(`${baseUrl}/api/session/start`, { method: "POST" });
    const sessionData = await sessionRes.json() as { sessionId: string };
    const sid = sessionData.sessionId;

    // Answer all 3 cards correctly (no round 2)
    const answers = [
      { cardId: "card-0", answer: "Paris" },
      { cardId: "card-1", answer: "4" },
      { cardId: "card-2", answer: "JavaScript" },
    ];
    for (const { cardId, answer } of answers) {
      const res = await fetch(`${baseUrl}/api/session/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, cardId, answer }),
      });
      expect(res.status).toBe(200);
    }

    const summaryRes = await fetch(`${baseUrl}/api/session/summary?sessionId=${sid}`);
    expect(summaryRes.status).toBe(200);
    const summary = await summaryRes.json() as {
      total: number;
      correct: number;
      incorrect: number;
    };
    expect(summary.total).toBe(3);
    expect(summary.correct).toBe(3);
    expect(summary.incorrect).toBe(0);
  });
});
