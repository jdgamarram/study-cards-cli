---

description: "Task list for React GUI Interface feature implementation"

---

# Tasks: React GUI Interface

**Input**: Design documents from `/specs/002-react-gui-interface/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/gui-api.md

**Tests**: Mandatory per constitution P4 (Test-First Discipline). Test tasks precede implementation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Existing CLI code**: `study-cards-cli/src/`
- **New GUI server code**: `study-cards-cli/src/gui/`
- **New React SPA code**: `study-cards-cli/gui/`
- **GUI tests**: `study-cards-cli/tests/gui/`
- Paths shown below assume the project structure from plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize GUI-specific tooling and configuration

- [ ] T001 Create `study-cards-cli/gui/` directory with `gui/package.json` (React 18, ReactDOM, Vite, @vitejs/plugin-react, @types/react, @types/react-dom, @testing-library/react)
- [ ] T002 [P] Create `gui/vite.config.ts` with React plugin and build output to `gui/dist/`
- [ ] T003 [P] Create `gui/tsconfig.json` extending root tsconfig with JSX support ("react-jsx")
- [ ] T004 [P] Create `gui/index.html` as the SPA entry point with `<div id="root">` and script reference to `src/main.tsx`
- [ ] T005 Update root `study-cards-cli/package.json` with `"gui"` build script, `"dev:gui"` script, and `"test:gui"` script
- [ ] T006 [P] Create `study-cards-cli/tests/gui/` directory structure with Vitest config extension for GUI server tests

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T007 Implement GUI HTTP server skeleton in `study-cards-cli/src/gui/server.ts` — static file serving from `gui/dist/`, random port binding to 127.0.0.1, browser auto-open via `open` (Node 22 built-in), JSON body parsing middleware
- [ ] T008 [P] Create React SPA skeleton in `gui/src/main.tsx` (ReactDOM.createRoot) and `gui/src/App.tsx` (basic layout shell with header/navigation)

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Launch and Browse Cards (Priority: P1) 🎯 MVP

**Goal**: User runs `study-cards gui questions.md`, browser opens, all cards displayed as flip cards. User can flip cards to reveal answers and navigate between them.

**Independent Test**: Run `npm start gui test-fixtures/sample-questions.md`, verify browser opens, confirm all 3 cards rendered with questions visible, click to flip, navigate forward/back.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T009 [P] [US1] Write failing server unit test for GET /api/cards endpoint in `study-cards-cli/tests/gui/server.test.ts`
- [ ] T010 [P] [US1] Write failing card list API integration test in `study-cards-cli/tests/gui/api.test.ts` — load sample-questions.md, verify JSON response has 3 cards

### Implementation for User Story 1

- [ ] T011 [US1] Implement card listing endpoint (GET /api/cards) in `study-cards-cli/src/gui/api/cards.ts` — read file via parser, return JSON
- [ ] T012 [US1] Wire GET /api/cards route into server.ts in `study-cards-cli/src/gui/server.ts`
- [ ] T013 [P] [US1] Create CardFlip component in `gui/src/components/CardFlip.tsx` — question visible, click to reveal answer, CSS flip animation, keyboard accessible
- [ ] T014 [P] [US1] Create CardList component in `gui/src/components/CardList.tsx` — grid/list of CardFlip components with forward/back navigation
- [ ] T015 [US1] Create useCards hook in `gui/src/hooks/useCards.ts` — fetch cards from /api/cards, manage card selection and navigation state
- [ ] T016 [US1] Wire up card browsing view in `gui/src/App.tsx` — fetch cards on mount, render CardList with loaded cards

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - GUI Study Session (Priority: P1)

**Goal**: User clicks "Start Study", cards presented one at a time with answer input. Visual feedback ("Correcto" / "Incorrecto"), progress indicator, auto round 2 for failed cards, final summary.

**Independent Test**: Start study session with 3-card deck, answer 2 correct and 1 incorrect, verify round 2 shows only the failed card, final summary matches.

### Tests for User Story 2 ⚠️

- [ ] T017 [P] [US2] Write failing server unit test for session endpoints (POST /api/session/start, POST /api/session/answer, GET /api/session/summary) in `study-cards-cli/tests/gui/server.test.ts`
- [ ] T018 [P] [US2] Write failing session API integration test in `study-cards-cli/tests/gui/api.test.ts` — full session flow: start, answer correctly, answer incorrectly, verify summary

### Implementation for User Story 2

- [ ] T019 [US2] Implement session API endpoints in `study-cards-cli/src/gui/api/session.ts` — POST /api/session/start, POST /api/session/answer, GET /api/session/summary (delegates to core/session.ts)
- [ ] T020 [US2] Wire session routes into server.ts in `study-cards-cli/src/gui/server.ts`
- [ ] T021 [P] [US2] Create StudySession component in `gui/src/components/StudySession.tsx` — card display, answer input, submit, Correcto/Incorrecto feedback, progress indicator, auto round 2
- [ ] T022 [P] [US2] Create Summary component in `gui/src/components/Summary.tsx` — Total/Correct/Incorrect counts, per-card details, "Study Again" button
- [ ] T023 [US2] Create useSession hook in `gui/src/hooks/useSession.ts` — session start, answer submission, feedback state, summary retrieval
- [ ] T024 [US2] Wire up study session flow in `gui/src/App.tsx` — Start Study button transitions to StudySession, session end shows Summary

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Card Management (Priority: P2)

**Goal**: User can add, edit, and delete cards through the GUI. Changes saved to the Markdown file with no formatting corruption.

**Independent Test**: Add a new card via GUI, verify it appears. Edit its text, verify file updated. Delete it, verify removed from deck and file.

### Tests for User Story 3 ⚠️

- [ ] T025 [P] [US3] Write failing parser unit test for writeCards in `study-cards-cli/tests/unit/parser/markdown.test.ts` — test: write cards preserves existing format, appends new cards, handles round-trip
- [ ] T026 [P] [US3] Write failing server unit tests for POST/PUT/DELETE /api/cards in `study-cards-cli/tests/gui/server.test.ts`
- [ ] T027 [US3] Write failing CRUD API integration test in `study-cards-cli/tests/gui/api.test.ts` — create card, update card, delete card, verify file updated

### Implementation for User Story 3

- [ ] T028 [US3] Add `writeCards(filePath, cards)` function to parser in `study-cards-cli/src/parser/markdown.ts` — write cards back to Markdown preserving ## heading format, blank lines, ordering
- [ ] T029 [US3] Implement card create/update/delete endpoints in `study-cards-cli/src/gui/api/cards.ts` — POST, PUT /api/cards/:id, DELETE /api/cards/:id
- [ ] T030 [US3] Wire CRUD routes into server.ts in `study-cards-cli/src/gui/server.ts`
- [ ] T031 [US3] Create CardEditor component in `gui/src/components/CardEditor.tsx` — form with question/answer fields for both add and edit modes
- [ ] T032 [US3] Wire up card management in `gui/src/App.tsx` — Add Card button, Edit/Delete buttons on cards, inline editing states

**Checkpoint**: All core user stories should now be independently functional

---

## Phase 6: User Story 4 - Keyboard Navigation & Accessibility (Priority: P3)

**Goal**: Users can navigate the GUI entirely via keyboard. All components have ARIA labels and focus management for screen reader support.

**Independent Test**: Complete a full study session using only keyboard (Tab, Enter, Space, Arrow keys, number keys) without touching the mouse.

### Implementation for User Story 4

- [ ] T033 [P] [US4] Add keyboard event handlers to CardFlip in `gui/src/components/CardFlip.tsx` — Space/Enter to flip, focus indicator
- [ ] T034 [P] [US4] Add keyboard event handlers to StudySession in `gui/src/components/StudySession.tsx` — Enter to submit, numeric keys for rating, Arrow keys for navigation
- [ ] T035 [P] [US4] Add keyboard event handlers to CardList in `gui/src/components/CardList.tsx` — Arrow keys for card navigation, Tab through cards
- [ ] T036 [US4] Add ARIA labels, roles, and focus management across all components in `gui/src/components/` — aria-label on cards, role="button" on flip areas, focus trap in modals, skip-to-content link

**Checkpoint**: At this point, all user stories should be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final testing, verification, and cleanup

- [ ] T037 [P] Add Playwright E2E test in `study-cards-cli/tests/gui/e2e/gui.test.ts` — full browser flow: launch, browse cards, study session, card management
- [ ] T038 [P] Add React component tests in `gui/src/__tests__/` for CardFlip, StudySession, Summary, CardEditor using @testing-library/react
- [ ] T039 Add error screen handling in `gui/src/App.tsx` for file-not-found and server errors (FR-010)
- [ ] T040 Add file-change detection in `study-cards-cli/src/gui/server.ts` — check lastModified on each request, return 409 FILE_MODIFIED if changed
- [ ] T041 Implement theme toggle (light/dark) in `gui/src/App.tsx` with local storage persistence
- [ ] T042 Run full test suite: `npm test` (CLI tests unaffected), `npm run test:gui` (GUI tests), verify all pass
- [ ] T043 Run `npm run lint` (Biome) and fix any issues across new files
- [ ] T044 Verify quickstart.md validation scenarios work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories proceed sequentially in priority order (P1, P1, P2, P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories. **MVP scope**
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) + US1 (shares App.tsx and server.ts wiring) but independently testable via direct API calls
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) + US1 (shares /api/cards base) but independently testable via direct API calls
- **User Story 4 (P3)**: Depends on US1, US2, US3 completion (enhances existing components)

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- API endpoints before React components
- Hooks before component wiring
- Story complete before moving to next priority

### Parallel Opportunities

- Setup tasks T002-T004 and T006 marked [P] can run in parallel
- Foundational tasks T007 and T008 marked [P] can run in parallel
- US1 tests T009 and T010 marked [P] can run in parallel
- US1 components T013 and T014 marked [P] can run in parallel
- US2 tests T017 and T018 marked [P] can run in parallel
- US2 components T021 and T022 marked [P] can run in parallel
- US3 tests T025 and T026 and T027 marked [P] can run in parallel
- US4 tasks T033, T034, T035 marked [P] can run in parallel
- Polish tasks T037, T038 marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Write failing server test for GET /api/cards in server.test.ts"
Task: "Write failing card list API integration test in api.test.ts"

# Launch CardFlip and CardList in parallel (different files):
Task: "Create CardFlip component in CardFlip.tsx"
Task: "Create CardList component in CardList.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test US1 independently — browse and flip cards
5. MVP is ready — card browsing via GUI works

### Incremental Delivery

1. Complete Setup + Foundational → Server + React skeleton ready
2. Add US1 → Browse and flip cards → **MVP!**
3. Add US2 → Study sessions with feedback → Core functionality
4. Add US3 → Card management → Full CRUD
5. Add US4 → Keyboard nav + a11y → Power user experience
6. Polish → E2E tests, error handling, theme, cleanup

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (browse cards)
   - Developer B: User Story 2 (study session) — can start in parallel using direct API tests
3. Developer A continues to User Story 3 (card management)
4. All polish tasks parallelized at the end

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Test-first: Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Feedback messages are in Spanish ("Correcto" / "Incorrecto") per spec
- GUI server uses Node.js built-in `http` — no Express dependency
- React SPA uses Vite, CSS modules, functional components with hooks
- Keyboard shortcuts: Space/Enter to flip, Arrow keys to navigate, Enter to submit
