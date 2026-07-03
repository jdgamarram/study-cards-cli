# Implementation Plan: Flashcard Study CLI

**Branch**: `001-study-cards-cli` | **Date**: 2026-06-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-study-cards-cli/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a minimalist CLI flashcard study app (`study-cards-cli`) in Node.js + TypeScript.
The app reads flashcards from a local `questions.md` file (Markdown with `##` delimiters),
runs an interactive terminal study session with exact-match answer grading, and
auto-repeats failed questions in a second round. Architecture follows module separation:
Markdown parsing, answer evaluation, and terminal I/O are independent layers.

## Technical Context

**Language/Version**: Node.js 22 LTS+ / TypeScript 5.x (strict mode)

**Primary Dependencies**: None for core logic. CLI layer may use `commander` (arg parsing)
and `chalk` (terminal colors) as lightweight optional dependencies.

**Storage**: Local filesystem — single `questions.md` file read at startup. No database.

**Testing**: Vitest (unit tests). Integration tests via child_process spawning the CLI.

**Target Platform**: Cross-platform Node.js (Windows, macOS, Linux)

**Project Type**: CLI

**Performance Goals**: Not applicable for a single-user CLI tool (< 1s startup for files
under 1MB is a reasonable benchmark).

**Constraints**: Zero runtime dependencies for core + parser layers. CLI dependencies
must be justified per constitution P5 (YAGNI). All business logic must be decoupled
from I/O for testability.

**Scale/Scope**: Single user, local files, maximum 1000 cards per file.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| P1 — Markdown-First Data | ✅ Pass | Flashcards stored as `.md` files, no DB |
| P2 — Simple CLI Experience | ✅ Pass | Minimal `study-cards <file>` interface |
| P3 — Module Separation | ✅ Pass | Parser / Core / CLI layers fully decoupled |
| P4 — Test-First Discipline (NON-NEGOTIABLE) | ✅ Pass | Vitest, unit + integration tests |
| P5 — Minimal Dependencies & YAGNI | ✅ Pass | Native Node.js APIs, custom Markdown parser |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-study-cards-cli/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
study-cards-cli/
├── src/
│   ├── parser/
│   │   └── markdown.ts        # Markdown → Card[] parsing
│   ├── core/
│   │   ├── evaluator.ts       # Answer comparison logic
│   │   └── session.ts         # Session orchestration & state
│   └── cli/
│       ├── index.ts           # Entry point, arg parsing
│       └── display.ts         # Terminal output formatting
├── tests/
│   ├── unit/
│   │   ├── parser/
│   │   │   └── markdown.test.ts
│   │   ├── core/
│   │   │   ├── evaluator.test.ts
│   │   │   └── session.test.ts
│   │   └── cli/
│   │       └── display.test.ts
│   └── integration/
│       └── cli.test.ts
├── package.json
├── tsconfig.json
├── biome.json
└── vitest.config.ts
```

**Structure Decision**: Single project (`study-cards-cli/`) following the three-module
architecture mandated by constitution P3. Each module maps to a `src/` subdirectory.
Tests mirror this structure under `tests/unit/`. Integration tests sit separately.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. Complexity tracking not required.
