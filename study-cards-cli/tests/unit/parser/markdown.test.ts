import { describe, it, expect } from "vitest";
import { markdownToCards } from "../../../src/parser/markdown.js";
import { ParseError } from "../../../src/core/types.js";

describe("markdownToCards", () => {
  it("parses a single card", () => {
    const input = "## What is TypeScript?\nA typed superset of JavaScript.";
    const cards = markdownToCards(input);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.question).toBe("What is TypeScript?");
    expect(cards[0]!.answer).toBe("A typed superset of JavaScript.");
  });

  it("parses multiple cards", () => {
    const input = [
      "## Q1",
      "A1",
      "",
      "## Q2",
      "A2",
    ].join("\n");
    const cards = markdownToCards(input);
    expect(cards).toHaveLength(2);
    expect(cards[0]!.question).toBe("Q1");
    expect(cards[0]!.answer).toBe("A1");
    expect(cards[1]!.question).toBe("Q2");
    expect(cards[1]!.answer).toBe("A2");
  });

  it("handles multi-line answers", () => {
    const input = [
      "## Big question",
      "First line",
      "Second line",
      "Third line",
    ].join("\n");
    const cards = markdownToCards(input);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.answer).toBe("First line\nSecond line\nThird line");
  });

  it("ignores content before the first heading", () => {
    const input = [
      "# Title",
      "Some intro text.",
      "",
      "## Real question",
      "Real answer",
    ].join("\n");
    const cards = markdownToCards(input);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.question).toBe("Real question");
  });

  it("trims whitespace from question and answer", () => {
    const input = "##  Spaced question  \n  Spaced answer  ";
    const cards = markdownToCards(input);
    expect(cards[0]!.question).toBe("Spaced question");
    expect(cards[0]!.answer).toBe("Spaced answer");
  });

  it("throws ParseError for empty input", () => {
    expect(() => markdownToCards("")).toThrow(ParseError);
    expect(() => markdownToCards("")).toThrow("archivo vacío");
  });

  it("throws ParseError for input with no headings", () => {
    expect(() => markdownToCards("Just some plain text.\nNo headings here.")).toThrow(ParseError);
    expect(() => markdownToCards("Just some plain text.\nNo headings here.")).toThrow("no se encontraron preguntas");
  });

  it("throws ParseError for content with headings but no answers", () => {
    const input = [
      "## Q1",
      "",
      "## Q2",
    ].join("\n");
    expect(() => markdownToCards(input)).toThrow(ParseError);
    expect(() => markdownToCards(input)).toThrow("sin respuesta");
  });
});
