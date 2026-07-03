# Data Model: React GUI Interface

## Overview

The GUI reuses the existing core entities (`Card`, `RoundResult`, `Session`) from the CLI
and adds new entities specific to the GUI: visual card state, deck browsing state, and
GUI settings.

## Existing Entities (Reused)

### Card

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier (position-based: "card-0", "card-1", ...) |
| `question` | `string` | The question text (from `## ` heading) |
| `answer` | `string` | The expected answer text (content after heading, trimmed) |

**GUI-specific additions**:
- The GUI assigns stable IDs based on card index in the deck
- Cards are rendered as flip components — the visual state (showing question vs. answer)
  is a UI concern, not a data model concern

### Session

Reused from CLI core module. The GUI wraps it in a reactive state layer.

### RoundResult

Reused from CLI core module. No changes needed.

## New GUI Entities

### DeckState

The current state of the card deck as displayed in the GUI.

| Field | Type | Description |
|-------|------|-------------|
| `cards` | `Card[]` | All cards loaded from the Markdown file |
| `filePath` | `string` | Path to the loaded Markdown file |
| `isDirty` | `boolean` | Whether unsaved changes exist |
| `lastModified` | `string (ISO date)` | Timestamp of the last file modification |

### GUISessionState

The reactive state of a study session in the GUI.

| Field | Type | Description |
|-------|------|-------------|
| `isActive` | `boolean` | Whether a study session is in progress |
| `currentCard` | `Card \| null` | The card currently being shown |
| `currentRound` | `number` | Round number (1 or 2) |
| `progress` | `{ current: number, total: number }` | Position within the current round |
| `lastFeedback` | `{ correct: boolean, correctAnswer: string } \| null` | Feedback from the last answer |
| `summary` | `{ total: number, correct: number, incorrect: number } \| null` | Session summary (shown when done) |

### GUISettings

User preferences persisted in browser local storage.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `theme` | `"light" \| "dark"` | `"light"` | Color theme |
| `autoFlipDelay` | `number` | `0` | Auto-flip card after N ms (0 = disabled) |
| `showProgress` | `boolean` | `true` | Show progress bar during study |
| `language` | `"es" \| "en"` | `"es"` | UI language |

## State Transitions

### Deck State

```
[Initial] → Load file → [Loaded]
[Loaded] → Edit card → [Dirty]
[Dirty] → Save → [Loaded]
[Loaded] → Reload → [Loaded] (external file change)
```

### GUI Session State

```
[Idle] → Start session → [Active: Round 1]
[Active: Round 1] → Submit answer (correct) → [Active: Round 1: next card] (or → [Summary] if last card)
[Active: Round 1] → Submit answer (incorrect) → [Active: Round 1: next card] (or → [Round 2 start] if last card)
[Active: Round 2] → Submit answer → [Active: Round 2: next card] (or → [Summary] if last card)
[Summary] → Close → [Idle]
```

## Data Flow

```
┌─────────────┐     HTTP GET /api/cards     ┌──────────────────┐
│             │ ◄────────────────────────── │                  │
│  Markdown   │     JSON: Card[]            │  React SPA (GUI)│
│  File (.md) │                              │  - CardFlip      │
│             │ ──────────────────────────► │  - StudySession  │
│             │     HTTP POST/PUT/DELETE     │  - Summary       │
└─────────────┘     /api/cards              └──────────────────┘
       ▲                    │                        │
       │                    ▼                        │
       │          ┌──────────────────┐              │
       │          │  GUI Server      │  HTTP POST    │
       └──────────│  (src/gui/)      │ ◄────────────┘
                  │  - server.ts     │  /api/session/*
                  │  - api/cards.ts  │
                  │  - api/session.ts│
                  └──────────────────┘
                          │
                          ▼
                  ┌──────────────────┐
                  │  Core + Parser   │
                  │  (existing)      │
                  └──────────────────┘
```
