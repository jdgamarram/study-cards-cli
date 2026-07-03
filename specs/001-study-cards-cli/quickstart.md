# Quickstart: Flashcard Study CLI

## Prerequisites

- Node.js 22 LTS+
- npm

## Setup

```bash
cd study-cards-cli
npm install
```

## Create a test questions file

Create `test-fixtures/sample-questions.md`:

```markdown
## What is the capital of France?
Paris

## What is 2 + 2?
4

## What language runs in Node.js?
JavaScript
```

## Run the CLI

```bash
npm start test-fixtures/sample-questions.md
```

Or via `tsx` directly:

```bash
npx tsx src/cli/index.ts test-fixtures/sample-questions.md
```

## Expected flow

1. The app displays each question one by one
2. You type an answer and press Enter
3. Feedback shows "Correcto" or "Incorrecto" with the right answer
4. After all 3 questions, a summary is shown
5. If any were wrong, a second round starts automatically with only failed questions

## Run tests

```bash
npm test
```

## Test structure

```
tests/unit/parser/markdown.test.ts   — Markdown parsing edge cases
tests/unit/core/evaluator.test.ts    — Answer comparison logic
tests/unit/core/session.test.ts      — Session orchestration
tests/unit/cli/display.test.ts       — Output formatting
tests/integration/cli.test.ts        — Full CLI execution via child_process
```

## Validation scenarios

| Scenario | Command | Expected outcome |
|----------|---------|------------------|
| Normal session | `npm start test-fixtures/sample-questions.md` | Interactive Q&A, summary at end |
| Second round | Answer 1 wrong, then correct in round 2 | Round 2 auto-starts with failed question |
| File not found | `npm start nonexistent.md` | "Error: archivo no encontrado" on stderr, exit code 1 |
| Empty file | `npm start test-fixtures/empty.md` | "Error: archivo vacío" on stderr, exit code 1 |
| No valid questions | `npm start test-fixtures/no-questions.md` | "Error: no se encontraron preguntas" on stderr, exit code 1 |

## Contracts & Data Model

- CLI contract: [contracts/cli-interface.md](contracts/cli-interface.md)
- Entities: [data-model.md](data-model.md)
