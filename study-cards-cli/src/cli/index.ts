import { existsSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline";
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
} from "../core/session.js";
import { type Card, ParseError } from "../core/types.js";
import { startServer } from "../gui/server.js";
import { markdownToCards } from "../parser/markdown.js";
import {
  formatError,
  formatFeedback,
  formatPrompt,
  formatQuestion,
  formatRoundTransition,
  formatSummary,
} from "./display.js";

const args = process.argv.slice(2);

if (args[0] === "gui") {
  const filePath = args[1];
  if (!filePath) {
    console.error(formatError("debe especificar la ruta del archivo questions.md"));
    process.exit(1);
  }

  if (!existsSync(filePath)) {
    console.error(formatError(`archivo no encontrado: ${filePath}`));
    process.exit(1);
  }

  await startServer({ filePath });
  console.log(`Presiona Ctrl+C para detener el servidor`);
  await new Promise(() => {});
  process.exit(0);
}

const filePath = args[0];
if (!filePath) {
  console.error(formatError("debe especificar la ruta del archivo questions.md"));
  process.exit(1);
}

if (!existsSync(filePath)) {
  console.error(formatError(`archivo no encontrado: ${filePath}`));
  process.exit(1);
}

let content: string;
try {
  content = readFileSync(filePath, "utf-8");
} catch {
  console.error(formatError(`no se pudo leer el archivo: ${filePath}`));
  process.exit(1);
}

let cards: Card[];
try {
  cards = markdownToCards(content);
} catch (e) {
  if (e instanceof ParseError) {
    console.error(formatError(e.message));
    process.exit(1);
  }
  throw e;
}

const session = createSession(cards);

if (!process.stdin.isTTY && !process.env.CI) {
  console.error(formatError("se requiere una terminal interactiva"));
  process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();

async function askQuestion(prompt: string): Promise<string> {
  process.stdout.write(prompt);
  const { value, done } = await lines.next();
  if (done) {
    const score = getScore(session);
    console.log(formatSummary(score.total, score.correct, score.incorrect));
    rl.close();
    process.exit(0);
  }
  return value ?? "";
}

async function runRound() {
  let questionNumber = 1;
  while (!isRoundComplete(session)) {
    const card = getCurrentCard(session);
    if (!card) break;

    console.log(formatQuestion(card, questionNumber));
    const answer = await askQuestion(formatPrompt());
    const result = submitAnswer(session, answer);

    console.log(formatFeedback(result.correct, card));
    await askQuestion("\nPresiona Enter para continuar...");

    advanceToNextCard(session);
    questionNumber++;
  }
}

async function runSession() {
  await runRound();

  while (!isSessionComplete(session)) {
    const failed = getFailedCardIndices(session, 1);
    if (failed.length > 0) {
      console.log(formatRoundTransition(failed.length));
      startNextRound(session);
      await runRound();
    }
  }

  const score = getScore(session);
  console.log(formatSummary(score.total, score.correct, score.incorrect));
  rl.close();
}

runSession().catch((err) => {
  console.error(formatError(`inesperado: ${err.message}`));
  rl.close();
  process.exit(1);
});
