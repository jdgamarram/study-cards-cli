# Data Model: Flashcard Study CLI

## Entities

### Card

A single flashcard with a question and its expected answer.

| Field | Type | Description |
|-------|------|-------------|
| `question` | `string` | The question text (from `## ` heading) |
| `answer` | `string` | The expected answer text (content after heading, trimmed) |

**Validation rules**:
- Question MUST be non-empty after trimming
- Answer MUST be non-empty after trimming
- Duplicate question text is allowed (cards are identified by position)

### RoundResult

The user's answer for a single card in a specific round.

| Field | Type | Description |
|-------|------|-------------|
| `cardIndex` | `number` | Index of the card in the original deck |
| `round` | `number` | Round number (1 or 2) |
| `userAnswer` | `string` | What the user typed |
| `correct` | `boolean` | Whether the answer matched the expected answer |

### Session

The entire study session state, comprising one or two rounds.

| Field | Type | Description |
|-------|------|-------------|
| `cards` | `Card[]` | All cards loaded from the file |
| `roundResults` | `RoundResult[]` | All individual answer records |
| `currentRound` | `number` | Current round number (1 or 2) |
| `currentCardIndex` | `number` | Index within the current round's card list |

**Session lifecycle**:

```
Load file → Parse cards → Round 1 (all cards) → Round 2 (failed cards only, if any) → Summary → Exit
```

Round 2 is triggered automatically when `roundResults` for round 1 contain at least
one incorrect answer. Cards for round 2 are the subset where `correct === false` in
round 1.

## Data Flow

```
questions.md (file)
    ↓ fs.readFileSync
string (raw markdown)
    ↓ parser.markdownToCards()
Card[]
    ↓ core/session.ts
Round 1 → evaluate answers → Round 2 (if any failed) → final tallies
    ↓ cli/display.ts
Terminal output (prompts, feedback, summary)
```
