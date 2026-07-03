# Feature Specification: Flashcard Study CLI

**Feature Branch**: `001-study-cards-cli`

**Created**: 2026-06-26

**Status**: Draft

**Input**: User description: "Create a minimalist CLI app called study-cards-cli for practicing flashcards from the terminal using Markdown files."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First Round Study Session (Priority: P1)

A user has a `questions.md` file with questions and answers in Markdown format.
They run the application pointing to that file and start a study session. The
system displays each question one by one. The user types their answer and
receives immediate feedback — "Correcto" or "Incorrecto" (with the correct answer
shown on failure). At the end of all questions, a summary shows total questions,
correct answers, and incorrect answers.

**Why this priority**: This is the core functionality of the application. Without
it the product has no value.

**Independent Test**: Can be fully tested by running the CLI against a sample
`questions.md` file with 3 known questions. The test verifies that all questions
are displayed, answers are evaluated correctly, and summary counts match.

**Acceptance Scenarios**:

1. **Given** a valid `questions.md` with 5 questions, **When** the user starts
   a session and answers all 5 (3 correct, 2 incorrect), **Then** the summary
   shows: Total: 5, Correct: 3, Incorrect: 2.
2. **Given** a running study session, **When** the user submits an answer
   matching the expected answer, **Then**    the system displays "Correcto" feedback
   before advancing.
3. **Given** a running study session, **When** the user submits an answer not
   matching the expected answer, **Then** the system displays "Incorrecto" with
   the correct answer before advancing.
4. **Given** a running study session, **When** all questions have been answered,
   **Then** the system displays the final summary and exits.

---

### User Story 2 - Second Round for Failed Questions (Priority: P2)

After completing a first round where the user got some answers wrong, the
application automatically starts a second round limited to only the questions
that were answered incorrectly. The user answers them again with feedback after
each. A combined final summary shows totals for both rounds.

**Why this priority**: This is the core differentiator for study effectiveness.
It reinforces weak areas without manual effort.

**Independent Test**: Can be tested by providing a `questions.md` with 3
questions, answering 2 incorrectly in round 1, and verifying that round 2 only
asks the 2 failed questions and the summary reflects combined results.

**Acceptance Scenarios**:

1. **Given** a first round with 5 questions (2 incorrect), **When** the first
   round ends, **Then** a second round starts automatically with only the 2
   failed questions.
2. **Given** a first round where all answers are correct, **When** the round
   ends, **Then** no second round starts and the final summary is shown.
3. **Given** a second round, **When** the user answers a failed question
   correctly, **Then** it is marked as recovered (correct) in the final summary.
4. **Given** a second round, **When** the user answers a failed question
   incorrectly again, **Then** it remains incorrect in the final summary.

---

### User Story 3 - Error Handling & Edge Cases (Priority: P3)

The user encounters non-ideal scenarios: missing file, empty file, malformed
Markdown, or no terminal (stdin/stdout unavailable). The system handles these
gracefully with clear error messages on stderr and non-zero exit codes.

**Why this priority**: Essential for robustness, but can be incrementally added
after core study flow works. Errors should never crash without explanation.

**Independent Test**: Can be tested by running the CLI with invalid inputs and
verifying the correct error message and exit code.

**Acceptance Scenarios**:

1. **Given** a non-existent file path, **When** the user runs the CLI, **Then**
   an error message is printed to stderr and the process exits with code 1.
2. **Given** an empty `questions.md` file, **When** the user starts a session,
   **Then** an error message indicates no questions found and the process exits
   with code 1.
3. **Given** a `questions.md` file with no valid question entries, **When** the
   user starts a session, **Then** an error message explains the format
   expectation and the process exits with code 1.

---

### Edge Cases

- What happens if stdin is piped vs. interactive terminal? The app detects TTY
  and uses interactive prompts only when available; otherwise errors with a
  clear message about interactive terminal requirement.
- What happens if the user sends EOF (Ctrl+D) during a prompt? The session
  aborts gracefully, showing partial summary up to the point of interruption.
- What happens when a question has a multi-line answer? All lines between the
  current and next question heading constitute the answer.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST parse a `questions.md` file and extract
  question-answer pairs using Markdown `##` headings as question delimiters.
- **FR-002**: The system MUST display each question one at a time and prompt the
  user for a text answer via stdin.
- **FR-003**: The system MUST compare the user's answer against the expected
  answer (case-insensitive, trimmed) and display "Correcto" or "Incorrecto" (in
  Spanish) with the correct answer shown on failure.
- **FR-004**: The system MUST track counts of total, correct, and incorrect
  answers across the session.
- **FR-005**: At session end, the system MUST display a summary in Spanish with
  Total, Correct, and Incorrect counts.
- **FR-006**: If any answers were incorrect in the first round, the system MUST
  automatically start a second round containing only the failed questions.
- **FR-007**: The system MUST accept the questions file path as a command-line
  argument (e.g., `study-cards questions.md`).
- **FR-008**: The system MUST exit with code 0 on successful completion and
  code 1 on errors.
- **FR-009**: Error messages MUST be printed to stderr only.

### Key Entities

- **Card**: A question-answer pair parsed from Markdown. Attributes: question
  text, answer text.
- **Session**: A study session consisting of one or more rounds. Tracks cards,
  round number, and per-card results (correct/incorrect per round).
- **Round**: A single pass through a set of cards. Round 1 includes all cards;
  round 2 (if needed) includes only cards answered incorrectly in round 1.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user with a 10-card `questions.md` can start the app, answer
  all 10 questions, and see a summary in under 2 minutes.
- **SC-002**: A user who gets 3 out of 10 answers wrong in round 1 is
  automatically presented with exactly 3 questions in round 2 without any
  manual intervention.
- **SC-003**: A user running the app with a non-existent file sees a clear
  error message and exit code 1 within 1 second.
- **SC-004**: 100% of questions from the input file are presented exactly once
  per round.

## Clarifications

### Session 2026-06-26

- Q: Answer comparison strategy? → A: Exact match (case-insensitive, trimmed). User answer must match the expected answer character-for-character after case normalization and whitespace trimming.
- Q: UI language? → A: Spanish. All prompts, feedback messages, and summary labels in Spanish.

## Assumptions

- The user has Node.js installed and runs the app via `npx` or a global
  installation.
- The `questions.md` file uses `## ` (level-2 Markdown headings) to delimit
  questions; the paragraph or paragraphs following each heading constitute the
  answer.
- Answers are plain text (no rich formatting). Comparison is
  case-insensitive after trimming leading/trailing whitespace.
- The app runs in an interactive terminal (TTY). Non-TTY environments are not
  supported.
- A maximum of 2 rounds per session. If answers remain incorrect after round 2,
  the session ends with the final summary.
- The application UI language is Spanish: all prompts, feedback, and summary
  labels appear in Spanish.
