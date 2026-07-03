# Feature Specification: React GUI Interface

**Feature Branch**: `002-react-gui-interface`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "Añade una interface gráfica en react y deja sin efecto las restriciones que se oponen"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Launch and Browse Cards (Priority: P1)

A user runs the GUI mode and sees all their flashcard decks in a visual interface. Cards are displayed with their questions visible. The user can browse through the deck, flip cards to reveal answers, and navigate between cards.

**Why this priority**: This is the core GUI experience — viewing and interacting with cards visually. Without it the GUI has no value.

**Independent Test**: Can be fully tested by launching the GUI, verifying the browser opens, loading a known `questions.md` file, and confirming all cards are rendered with questions visible and answers hidden until flipped.

**Acceptance Scenarios**:

1. **Given** a running GUI instance with a loaded deck of 5 cards, **When** the user opens the browser, **Then** all 5 cards are displayed with their questions visible.
2. **Given** a card showing a question, **When** the user clicks/taps the card, **Then** the card flips to reveal the answer.
3. **Given** a card showing its answer, **When** the user clicks/taps the card again, **Then** the card flips back to show the question.
4. **Given** a deck with multiple cards, **When** the user navigates forward/backward, **Then** the correct card is displayed.

---

### User Story 2 - GUI Study Session (Priority: P1)

A user starts a study session from the GUI. Cards are presented one at a time. The user types or selects their answer, receives visual feedback (correct/incorrect), and sees a progress indicator. At the end, a visual summary shows results.

**Why this priority**: The study session is the primary value of the application. Users should be able to study from the GUI just as they do from the CLI.

**Independent Test**: Can be tested by starting a study session with a 3-card deck, answering correctly/incorrectly, and verifying feedback and summary display.

**Acceptance Scenarios**:

1. **Given** a deck loaded in the GUI, **When** the user clicks "Start Study", **Then** the first card is shown in study mode (question + answer input).
2. **Given** a study session in progress, **When** the user submits a correct answer, **Then** visual "Correcto" feedback is shown with the next card button.
3. **Given** a study session in progress, **When** the user submits an incorrect answer, **Then** visual "Incorrecto" feedback is shown along with the correct answer and the next card button.
4. **Given** all cards answered in a study session, **When** the session ends, **Then** a visual summary shows Total, Correct, and Incorrect counts.
5. **Given** a study session with incorrect answers, **When** round 1 ends, **Then** round 2 starts automatically with only the failed cards.

---

### User Story 3 - Card Management (Priority: P2)

A user can view, add, and edit cards through the GUI. The user can modify question or answer text, add new cards to the deck, or delete existing cards. Changes are saved back to the Markdown file.

**Why this priority**: Managing cards via GUI is more accessible than editing Markdown directly, but the CLI can still be used for this. Lower priority than studying.

**Independent Test**: Can be tested by adding a new card via the GUI, verifying it appears in the deck, editing its text, and confirming the underlying Markdown file is updated.

**Acceptance Scenarios**:

1. **Given** the GUI showing a deck, **When** the user clicks "Add Card", **Then** a form appears to enter question and answer.
2. **Given** a card displayed in the GUI, **When** the user clicks "Edit", **Then** the card becomes editable with the current question and answer pre-filled.
3. **Given** an edited card, **When** the user saves changes, **Then** the Markdown file is updated and the GUI reflects the change.
4. **Given** a card displayed in the GUI, **When** the user clicks "Delete" and confirms, **Then** the card is removed from the deck and the Markdown file is updated.

---

### User Story 4 - Keyboard Navigation & Accessibility (Priority: P3)

Advanced users can navigate the GUI entirely via keyboard shortcuts: flip cards (Space/Enter), rate answers (1-4), navigate (Arrow keys), and start/end sessions. The interface supports screen readers with ARIA labels.

**Why this priority**: Keyboard navigation improves efficiency for power users and accessibility for users with disabilities. It can be added incrementally.

**Independent Test**: Can be tested by performing all study actions using only the keyboard and verifying correct behavior.

**Acceptance Scenarios**:

1. **Given** the GUI is focused, **When** the user presses Space or Enter, **Then** the visible card flips.
2. **Given** a study session, **When** the user presses numeric keys (1-4) to rate their answer, **Then** the rating is registered and the next card appears.

---

### Edge Cases

- What happens when the Markdown file is modified externally while the GUI is open? The GUI detects the file change and offers to reload.
- What happens if the browser is closed while a study session is in progress? The session state is persisted and can be resumed.
- What happens when the GUI is started without a valid Markdown file? An error screen is shown with guidance to provide a file.
- How does the GUI handle very large decks (1000+ cards)? Virtual scrolling or pagination is used to maintain performance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a GUI mode launched via `study-cards gui [file]` that starts a local web server and opens the default browser.
- **FR-002**: The GUI MUST display all cards from the loaded Markdown file as interactive cards with question visible and answer hidden.
- **FR-003**: The GUI MUST support card flip animation to reveal/hide the answer on click or tap.
- **FR-004**: The GUI MUST provide a study session mode that presents cards one at a time with answer input.
- **FR-005**: The GUI MUST show visual feedback ("Correcto" / "Incorrecto") with the correct answer on failure, matching the CLI behavior.
- **FR-006**: The GUI MUST display a visual summary at session end with Total, Correct, and Incorrect counts.
- **FR-007**: The GUI MUST automatically start a second round for failed questions, matching CLI behavior.
- **FR-008**: The GUI MUST allow users to add, edit, and delete cards with changes persisted to the Markdown file.
- **FR-009**: The GUI MUST show a progress indicator during study sessions (current card / total cards).
- **FR-010**: The GUI MUST handle file-not-found errors with a user-friendly error screen.
- **FR-011**: The GUI MUST support keyboard navigation: flip card (Space/Enter), navigate (Arrow keys).
- **FR-012**: The GUI MUST persist the Markdown file format when saving edits — no data loss or formatting corruption.
- **FR-013**: The GUI MUST use the same core parser and session logic as the CLI, sharing code rather than duplicating it.
- **FR-014**: The GUI MUST respond within 200ms for card flips, navigation, and answer submission to feel instantaneous.
- **FR-015**: The GUI MUST work in at least Chrome and Firefox.

### Key Entities

- **Card**: A question-answer pair displayed as a flip card in the GUI. Same entity as CLI but with visual representation.
- **Deck**: The collection of cards loaded from a Markdown file. Displayed as a grid or list in browse mode.
- **Session**: A study session visualized in the GUI with progress tracking.
- **GUISettings**: User preferences (theme, keyboard shortcuts, auto-flip timer) persisted in local storage.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can launch the GUI and browse all cards from a 10-card deck in under 5 seconds (from command to cards visible).
- **SC-002**: A user can complete a full study session (round 1 + round 2) on 10 cards via the GUI in under 3 minutes.
- **SC-003**: The GUI startup time (from command to browser loading the interface) is under 3 seconds.
- **SC-004**: 100% of core CLI study features (round 1, round 2, Correcto/Incorrecto, summary) are available in the GUI with identical behavior.
- **SC-005**: A user can create a new card via the GUI and see it in the deck within 2 seconds.
- **SC-006**: The GUI does not introduce bugs into or corrupt existing Markdown files.

## Assumptions

- The GUI is launched as a subcommand (`study-cards gui`) of the existing CLI, embedding a local HTTP server that serves the React SPA and opens the default browser.
- A lightweight HTTP server (Node.js built-in or small library) serves the GUI.
- The React SPA is pre-built during the project build step and served as static files. No React dev server is needed at runtime.
- The GUI reuses the existing core parser and session modules from the CLI — no duplication of business logic.
- The GUI explicitly overrides the following constitutional principles for this feature: **Simple CLI Experience** (Principle II) — the application now includes a web GUI alongside the CLI; **Minimal Dependencies & YAGNI** (Principle V) — React is a new runtime dependency; **Technology Stack** — React and a bundler are added to the build toolchain.
- All other constitutional principles remain in full effect: Markdown-First Data (I), Module Separation (III), Test-First Discipline (IV), and Governance remain unchanged.
- Markdown file format (`## ` headings for questions) is preserved exactly when saving edits.
- The GUI is a single-page application (SPA) within a single HTML file served by the CLI.
