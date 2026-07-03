# GUI API Contract

## Overview

The GUI server exposes a REST-like JSON API over HTTP. All endpoints return JSON.
The server binds to `127.0.0.1` on a random available port.

## Base URL

```
http://127.0.0.1:{port}/
```

The port is printed to stdout when the GUI starts and the browser is opened automatically.

## Static Assets

### `GET /`

Serves the React SPA (`index.html`). All static assets are served from the built
`gui/dist/` directory. The SPA uses client-side routing (hash-based), so all asset
paths are relative to the root.

## Card API

### `GET /api/cards`

Returns all cards from the loaded Markdown file.

**Response `200 OK`**:
```json
{
  "cards": [
    { "id": "card-0", "question": "What is...", "answer": "..." },
    { "id": "card-1", "question": "How does...", "answer": "..." }
  ],
  "filePath": "/path/to/questions.md",
  "cardCount": 2
}
```

### `POST /api/cards`

Creates a new card. Appends to the Markdown file.

**Request**:
```json
{
  "question": "New question",
  "answer": "New answer"
}
```

**Response `201 Created`**:
```json
{
  "id": "card-2",
  "question": "New question",
  "answer": "New answer"
}
```

**Errors**:
- `400` — Missing or empty `question` or `answer`

### `PUT /api/cards/:id`

Updates an existing card's question and/or answer.

**Request**:
```json
{
  "question": "Updated question",
  "answer": "Updated answer"
}
```

**Response `200 OK`**:
```json
{
  "id": "card-0",
  "question": "Updated question",
  "answer": "Updated answer"
}
```

**Errors**:
- `400` — Missing or empty fields
- `404` — Card ID not found

### `DELETE /api/cards/:id`

Deletes a card from the deck.

**Response `200 OK`**:
```json
{
  "deleted": true,
  "id": "card-0"
}
```

**Errors**:
- `404` — Card ID not found

## Session API

### `POST /api/session/start`

Starts a new study session with the current deck.

**Response `200 OK`**:
```json
{
  "sessionId": "session-1",
  "currentCard": { "id": "card-0", "question": "What is...", "answer": "" },
  "round": 1,
  "progress": { "current": 1, "total": 5 }
}
```

Note: `answer` is intentionally empty when returning the current card to the
client. The full answer is only sent in feedback responses.

### `POST /api/session/answer`

Submits an answer for the current card.

**Request**:
```json
{
  "sessionId": "session-1",
  "cardId": "card-0",
  "answer": "user typed answer"
}
```

**Response `200 OK` (feedback for current card)**:
```json
{
  "correct": true,
  "correctAnswer": "Expected answer",
  "userAnswer": "user typed answer",
  "feedback": "Correcto",
  "currentCard": null,
  "round": 1,
  "roundComplete": false,
  "progress": { "current": 2, "total": 5 },
  "sessionComplete": false
}
```

**Fields**:
- `correct`: Whether the answer matched
- `correctAnswer`: The expected answer (always included)
- `userAnswer`: What the user typed (echoed back)
- `feedback`: "Correcto" or "Incorrecto" (in Spanish)
- `currentCard`: The next card to answer, or `null` if round is complete
- `round`: Current round number
- `roundComplete`: Whether the current round just ended
- `sessionComplete`: Whether the entire session (all rounds) is done
- `progress`: Position within the current round

**When `sessionComplete` is `true`**, use `GET /api/session/summary` to get full results.

### `GET /api/session/summary`

Returns the final summary after the session completes.

**Response `200 OK`**:
```json
{
  "total": 5,
  "correct": 3,
  "incorrect": 2,
  "rounds": 2,
  "details": [
    { "cardId": "card-0", "question": "What is...", "round1": true, "round2": null },
    { "cardId": "card-1", "question": "How does...", "round1": false, "round2": true }
  ]
}
```

**Fields**:
- `total`: Total unique cards in the deck
- `correct`: Total correct after all rounds
- `incorrect`: Total incorrect after all rounds
- `rounds`: Number of rounds played (1 or 2)
- `details`: Per-card result with `round1` (boolean or null if skipped) and `round2`

## Error Responses

All errors follow this format:

```json
{
  "error": "Descriptive error message in Spanish",
  "code": "ERROR_CODE"
}
```

**Common error codes**:
| HTTP Status | Code | Meaning |
|-------------|------|---------|
| 400 | `INVALID_INPUT` | Missing or invalid request body |
| 400 | `EMPTY_FIELD` | Required field is empty |
| 404 | `NOT_FOUND` | Card ID or session not found |
| 409 | `FILE_MODIFIED` | Markdown file modified externally (user must reload) |
| 500 | `FILE_ERROR` | Could not read/write the Markdown file |
