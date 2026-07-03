# Quickstart: React GUI Interface

## Prerequisites

- Node.js 22 LTS+
- npm
- Chrome or Firefox

## Setup

```bash
cd study-cards-cli
npm install
```

## Build the React SPA

```bash
cd gui
npm install
npm run build
cd ..
```

## Run the GUI

```bash
npm start gui test-fixtures/sample-questions.md
```

Or via `tsx` directly:

```bash
npx tsx src/cli/index.ts gui test-fixtures/sample-questions.md
```

The CLI will start the server and open the browser automatically.

## Expected flow

1. Browser opens showing the deck of all cards with questions visible
2. Click a card to flip it and reveal the answer
3. Click "Start Study" to begin a study session
4. Type your answer and click Submit (or press Enter)
5. Visual feedback shows "Correcto" or "Incorrecto" with the correct answer
6. After all questions, a visual summary shows Total, Correct, Incorrect counts
7. If any answers were wrong, round 2 starts automatically with failed questions only
8. Close the browser tab or press Ctrl+C in the terminal to stop the server

## Run tests

```bash
cd study-cards-cli
npm test                              # All tests (CLI + GUI)
npm test -- tests/gui/                # GUI tests only
```

## Validation scenarios

| Scenario | Command | Expected outcome |
|----------|---------|------------------|
| Browse cards | `npm start gui test-fixtures/sample-questions.md` | Browser opens showing 3 cards with questions visible |
| Flip card | Click on a card | Card flips with animation, answer revealed |
| Study session | Click "Start Study" | First card shown in study mode with answer input |
| Correct answer | Type "Paris" for capital of France | "Correcto" feedback shown |
| Incorrect answer | Type "London" for capital of France | "Incorrecto" with "Paris" shown |
| Second round | Answer 1 wrong in round 1 | Round 2 auto-starts with only the failed card |
| Add card | Click "Add Card", fill form, save | New card appears in deck, Markdown file updated |
| Edit card | Click "Edit" on a card, modify, save | Card updated, Markdown file updated |
| Delete card | Click "Delete", confirm | Card removed from deck and Markdown file |
| File not found | `npm start gui nonexistent.md` | Error screen with guidance |

## Test structure (new GUI tests)

```
tests/gui/
├── server.test.ts            — HTTP server unit tests (endpoints, error codes)
├── api.cards.test.ts         — Card CRUD API integration tests
├── api.session.test.ts       — Session API integration tests
└── e2e/                      — End-to-end browser tests (Playwright)
    └── gui.test.ts           — Full browser flow: browse, study, manage cards
```

## Contracts & Data Model

- GUI API contract: [contracts/gui-api.md](contracts/gui-api.md)
- Entities: [data-model.md](data-model.md)
