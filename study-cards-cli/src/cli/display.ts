import type { Card } from "../core/types.js";

export function formatQuestion(card: Card, index: number): string {
  return `Pregunta ${index}: ${card.question}`;
}

export function formatFeedback(correct: boolean, card: Card): string {
  if (correct) return "Correcto!";
  return `Incorrecto. Respuesta correcta: ${card.answer}`;
}

export function formatSummary(total: number, correct: number, incorrect: number): string {
  return [
    "---",
    "Resumen final",
    `Total: ${total}`,
    `Correctas: ${correct}`,
    `Incorrectas: ${incorrect}`,
    "---",
  ].join("\n");
}

export function formatRoundTransition(count: number): string {
  return ["---", `Segunda ronda: ${count} preguntas falladas`, "---"].join("\n");
}

export function formatPrompt(): string {
  return "Tu respuesta:\n> ";
}

export function formatError(message: string): string {
  return `Error: ${message}`;
}
