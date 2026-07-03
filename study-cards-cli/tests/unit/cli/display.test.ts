import { describe, it, expect } from "vitest";
import { formatQuestion, formatFeedback, formatSummary, formatRoundTransition, formatError } from "../../../src/cli/display.js";
import type { Card, RoundResult } from "../../../src/core/types.js";

const card: Card = { question: "Test?", answer: "Answer" };

describe("display", () => {
  describe("formatQuestion", () => {
    it("formats a question with index", () => {
      const result = formatQuestion(card, 1);
      expect(result).toContain("Pregunta 1");
      expect(result).toContain("Test?");
    });
  });

  describe("formatFeedback", () => {
    it("shows correcto for correct answer", () => {
      const result = formatFeedback(true, card);
      expect(result).toContain("Correcto");
    });

    it("shows incorrecto with correct answer", () => {
      const result = formatFeedback(false, card);
      expect(result).toContain("Incorrecto");
      expect(result).toContain("Answer");
    });
  });

  describe("formatSummary", () => {
    it("displays total, correct, and incorrect counts", () => {
      const result = formatSummary(10, 7, 3);
      expect(result).toContain("Resumen final");
      expect(result).toContain("Total: 10");
      expect(result).toContain("Correctas: 7");
      expect(result).toContain("Incorrectas: 3");
    });
  });

  describe("formatRoundTransition", () => {
    it("announces second round", () => {
      const result = formatRoundTransition(3);
      expect(result).toContain("Segunda ronda");
      expect(result).toContain("3 preguntas falladas");
    });
  });

  describe("formatError", () => {
    it("formats an error message with Error prefix", () => {
      const result = formatError("archivo no encontrado");
      expect(result).toContain("Error");
      expect(result).toContain("archivo no encontrado");
    });
  });
});
