import type { Card } from "../core/types.js";
import { ParseError } from "../core/types.js";

export function markdownToCards(content: string): Card[] {
  if (content.trim() === "") {
    throw new ParseError("archivo vacío");
  }

  const lines = content.split("\n");
  const cards: Card[] = [];
  let hasHeading = false;

  let currentQuestion: string | null = null;
  let currentAnswerLines: string[] = [];

  function flushCard() {
    if (currentQuestion !== null) {
      const answer = currentAnswerLines.join("\n").trim();
      if (answer) {
        cards.push({ question: currentQuestion.trim(), answer });
      }
    }
    currentQuestion = null;
    currentAnswerLines = [];
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trimEnd();
    const headingMatch = trimmed.match(/^##\s+(.+)/);
    if (headingMatch) {
      hasHeading = true;
      flushCard();
      currentQuestion = headingMatch[1] as string;
    } else if (currentQuestion !== null) {
      currentAnswerLines.push(trimmed);
    }
  }

  flushCard();

  if (!hasHeading) {
    throw new ParseError("no se encontraron preguntas con el formato ##");
  }

  if (cards.length === 0) {
    throw new ParseError("preguntas sin respuesta");
  }

  return cards;
}

export function cardsToMarkdown(cards: Card[]): string {
  return cards
    .map((card) => {
      const question = `## ${card.question}`;
      const answer = card.answer.trimEnd();
      return `${question}\n${answer}`;
    })
    .join("\n\n") + "\n";
}
