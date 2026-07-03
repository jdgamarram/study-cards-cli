import { readFileSync, writeFileSync } from "node:fs";
import { type Card, ParseError } from "../../core/types.js";
import { cardsToMarkdown, markdownToCards } from "../../parser/markdown.js";

export interface CardResponse {
  id: string;
  question: string;
  answer: string;
}

function toResponse(card: Card, index: number): CardResponse {
  return { id: `card-${index}`, question: card.question, answer: card.answer };
}

function parseIndex(cardId: string): number {
  return Number.parseInt(cardId.replace("card-", ""), 10);
}

export function readCards(filePath: string): Card[] {
  if (!filePath) return [];
  try {
    const content = readFileSync(filePath, "utf-8");
    return markdownToCards(content);
  } catch (e) {
    if (e instanceof ParseError) return [];
    throw e;
  }
}

export function writeCards(filePath: string, cards: Card[]): void {
  const md = cardsToMarkdown(cards);
  writeFileSync(filePath, md, "utf-8");
}

export function handleGetCards(filePath: string) {
  const cards = readCards(filePath);
  return {
    cards: cards.map(toResponse),
    filePath,
    cardCount: cards.length,
  };
}

export function handleCreateCard(filePath: string, question: string, answer: string) {
  const cards = readCards(filePath);
  const newCard: Card = { question, answer };
  cards.push(newCard);
  writeCards(filePath, cards);
  return toResponse(newCard, cards.length - 1);
}

export function handleUpdateCard(filePath: string, cardId: string, question: string, answer: string) {
  const cards = readCards(filePath);
  const index = parseIndex(cardId);
  if (index < 0 || index >= cards.length) return null;

  cards[index] = { question, answer } as Card;
  writeCards(filePath, cards);
  return toResponse(cards[index] as Card, index);
}

export function handleDeleteCard(filePath: string, cardId: string) {
  const cards = readCards(filePath);
  const index = parseIndex(cardId);
  if (index < 0 || index >= cards.length) return false;

  cards.splice(index, 1);
  writeCards(filePath, cards);
  return true;
}
