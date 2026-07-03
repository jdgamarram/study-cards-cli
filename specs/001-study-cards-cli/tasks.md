---

description: "Task list for Flashcard Study CLI feature implementation"

---

# Tasks: Flashcard Study CLI

**Input**: Design documents from `/specs/001-study-cards-cli/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Mandatory per constitution P4 (Test-First Discipline). Test tasks precede implementation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `study-cards-cli/src/`, `study-cards-cli/tests/` at repository root
- Paths shown below assume single project structure from plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic tooling

- [x] T001 Create project directory structure: `study-cards-cli/src/parser/`, `src/core/`, `src/cli/`, `tests/unit/parser/`, `tests/unit/core/`, `tests/unit/cli/`, `tests/integration/`
- [x] T002 [P] Initialize package.json with Node.js 22+, TypeScript 5.x, and Vitest as dev dependency in `study-cards-cli/package.json`
- [x] T003 [P] Configure TypeScript with strict mode in `study-cards-cli/tsconfig.json`
- [x] T004 [P] Configure Vitest in `study-cards-cli/vitest.config.ts`
- [x] T005 [P] Configure Biome for linting and formatting in `study-cards-cli/biome.json`
- [x] T006 Create test fixture files: `study-cards-cli/test-fixtures/sample-questions.md` (3+ cards) and `study-cards-cli/test-fixtures/empty.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data types and interfaces that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Define TypeScript interfaces for Card, RoundResult, and Session in `study-cards-cli/src/core/types.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - First Round Study Session (Priority: P1) 🎯 MVP

**Goal**: User can load a questions.md file, answer questions interactively, and see a summary with correct/incorrect counts.

**Independent Test**: Run `tsx src/cli/index.ts test-fixtures/sample-questions.md`, answer all questions (mix correct/incorrect), verify feedback and summary display with matching counts.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T008 [P] [US1] Write failing parser unit tests in `study-cards-cli/tests/unit/parser/markdown.test.ts` — test: single card, multiple cards, multi-line answers, content before first heading ignored
- [x] T009 [P] [US1] Write failing evaluator unit tests in `study-cards-cli/tests/unit/core/evaluator.test.ts` — test: exact match, case-insensitive, trimmed, empty input
- [x] T010 [P] [US1] Write failing session unit tests in `study-cards-cli/tests/unit/core/session.test.ts` — test: single round flow, card tracking, score tallying
- [x] T011 [P] [US1] Write failing display unit tests in `study-cards-cli/tests/unit/cli/display.test.ts` — test: question formatting, feedback strings, summary output
- [x] T012 [US1] Write failing integration test in `study-cards-cli/tests/integration/cli.test.ts` — test: full CLI execution via child_process with known answers

### Implementation for User Story 1

- [x] T013 [US1] Implement Markdown parser in `study-cards-cli/src/parser/markdown.ts` — parse `## ` headings as questions, content between as answers
- [x] T014 [US1] Implement answer evaluator in `study-cards-cli/src/core/evaluator.ts` — case-insensitive trimmed exact comparison
- [x] T015 [US1] Implement session orchestrator in `study-cards-cli/src/core/session.ts` — single round, card iteration, score tracking
- [x] T016 [US1] Implement CLI display module in `study-cards-cli/src/cli/display.ts` — question prompt, Correcto/Incorrecto feedback, summary output (Spanish)
- [x] T017 [US1] Implement CLI entry point in `study-cards-cli/src/cli/index.ts` — arg parsing via process.argv, readline prompt loop, exit codes
- [x] T018 [US1] Add package.json scripts (start, build, test) and wire up tsconfig paths resolution

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Second Round for Failed Questions (Priority: P2)

**Goal**: After round 1, if any answers were incorrect, a second round auto-starts with only failed questions. Summary reflects combined results.

**Independent Test**: Use sample questions.md with 3 cards, answer 2 incorrectly in round 1. Verify round 2 shows only the 2 failed cards. Correct one of them in round 2. Final summary shows combined totals.

### Tests for User Story 2 ⚠️

- [ ] T019 [P] [US2] Write failing session unit tests for round 2 logic in `study-cards-cli/tests/unit/core/session.test.ts` — test: round 2 auto-start, failed-card subset, combined tallies, all-correct skips round 2
- [ ] T020 [P] [US2] Write failing display unit tests for round transition in `study-cards-cli/tests/unit/cli/display.test.ts` — test: "Segunda ronda: preguntas falladas" message
- [ ] T021 [US2] Write failing integration test for two-round flow in `study-cards-cli/tests/integration/cli.test.ts`

### Implementation for User Story 2

- [ ] T022 [US2] Implement round-2 filtering and combined scoring in `study-cards-cli/src/core/session.ts`
- [ ] T023 [US2] Update display for round transition announcement and combined summary in `study-cards-cli/src/cli/display.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Error Handling & Edge Cases (Priority: P3)

**Goal**: System handles missing file, empty file, malformed Markdown, non-TTY terminal, and EOF gracefully with clear Spanish error messages on stderr and exit code 1.

**Independent Test**: Run CLI with nonexistent file → error message on stderr + exit code 1. Run with empty file → same. Run without TTY → same.

### Tests for User Story 3 ⚠️

- [ ] T024 [P] [US3] Write failing parser unit tests for error scenarios in `study-cards-cli/tests/unit/parser/markdown.test.ts` — test: empty file, no valid questions, malformed content
- [ ] T025 [P] [US3] Write failing CLI unit tests for error scenarios in `study-cards-cli/tests/unit/cli/display.test.ts` — test: error message formatting
- [ ] T026 [US3] Write failing integration tests for error scenarios in `study-cards-cli/tests/integration/cli.test.ts` — test: file not found, empty file, no valid questions

### Implementation for User Story 3

- [ ] T027 [US3] Implement empty-file and no-valid-questions detection in `study-cards-cli/src/parser/markdown.ts` — throw typed errors with Spanish messages
- [ ] T028 [US3] Implement file-not-found and non-TTY detection in `study-cards-cli/src/cli/index.ts` — check fs.existsSync before parsing, check isTTY on stdin
- [ ] T029 [US3] Implement EOF (Ctrl+D) graceful interruption with partial summary in `study-cards-cli/src/cli/index.ts`
- [ ] T030 [US3] Wire error messages to stderr per contract in `study-cards-cli/src/cli/index.ts` — use console.error with Spanish messages defined in contracts/cli-interface.md

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification and cleanup

- [ ] T031 Run `pnpm test` and verify all tests pass
- [ ] T032 Run `pnpm lint` (Biome) and fix any issues
- [ ] T033 Verify quickstart.md scenarios work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories proceed sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories. **MVP scope**
- **User Story 2 (P2)**: Depends on US1 completion (extends session.ts and display.ts)
- **User Story 3 (P3)**: Depends on US1 completion (adds error handling to existing modules from US1)

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Types/entities before implementation
- Core logic before CLI wiring
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks T002-T005 marked [P] can run in parallel
- Parser and evaluator tests (T008, T009) can run in parallel
- Session and display tests (T010, T011) can run in parallel
- Parser and evaluator implementation (T013, T014) can run in parallel
- Session and display implementation (T015, T016) can run in parallel
- US2 tests T019 and T020 can run in parallel
- US3 tests T024 and T025 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (types.ts)
3. Complete Phase 3: User Story 1 (tests + implementation)
4. **STOP and VALIDATE**: Test US1 independently
5. MVP is ready — basic study session works

### Incremental Delivery

1. Complete Setup + Foundational → Types ready
2. Add User Story 1 → Test independently → **MVP!**
3. Add User Story 2 → Test independently → Second round reinforcement
4. Add User Story 3 → Test independently → Robust error handling

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Test-first: Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Error messages and UI are in Spanish per spec clarifications
