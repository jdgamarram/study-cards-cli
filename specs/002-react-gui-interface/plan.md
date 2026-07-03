# Implementation Plan: React GUI Interface

**Branch**: `002-react-gui-interface` | **Date**: 2026-06-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-react-gui-interface/spec.md`

## Summary

Add a graphical user interface (React SPA) to the existing flashcard CLI. Launched via `study-cards gui [file]`, the GUI starts a local HTTP server that serves a React SPA and opens the browser. The GUI reuses the existing core parser and session logic from the CLI, sharing code rather than duplicating it. Users can browse cards, study with visual feedback, and manage cards (add/edit/delete) — all persisted to the same Markdown files. Explicitly overrides Constitution Principles II (CLI-only), V (minimal deps), and Technology Stack (React + bundler) per user request.

## Technical Context

**Language/Version**: Node.js 22 LTS+, TypeScript 5.x (strict mode)

**Primary Dependencies**:
- **Existing CLI**: No new runtime dependencies for the CLI itself (server uses Node.js built-in `http` module)
- **React SPA**: React 18+, ReactDOM, Vite (bundler), @types/react, @types/react-dom
- **Dev**: Vitest + @testing-library/react (GUI component tests)

**Storage**: Markdown files (same `questions.md` format as CLI) — read/write through the existing parser module. The HTTP server exposes a minimal JSON API for CRUD operations that delegates to the parser.

**Testing**: Vitest (unit + integration for server), @testing-library/react (component tests for React SPA). GUI integration tests use headless browser (Playwright) to verify end-to-end flows.

**Target Platform**: Chrome and Firefox (per FR-015). Local development via `tsx` for the server, Vite dev server for the React app.

**Project Type**: CLI + Web GUI (React SPA served by local HTTP server embedded in the CLI)

**Performance Goals**: Card flips, navigation, and answer submission respond in under 200ms (FR-014). GUI startup (command to browser loaded) under 3 seconds (SC-003).

**Constraints**: Markdown file format must be preserved — no data loss or formatting corruption on save (FR-012). Zero runtime dependencies added to the core/parser modules (Constitution P5 still applies to those layers).

**Scale/Scope**: Single-user local usage. Decks up to 1000+ cards with virtual scrolling/pagination.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Gate 1: Markdown-First Data (PI)
- **Status**: ✅ PASS
- **Verification**: The GUI reads from and writes to the same Markdown files as the CLI. No databases, JSON, YAML, or binary formats for card storage. The filesystem remains the data store.

### Gate 2: Simple CLI Experience (PII)
- **Status**: ⚠️ OVERRIDDEN (user-requested)
- **Justification**: The user explicitly requested to "deja sin efecto las restricciones que se oponen" (disable opposing restrictions). The GUI is additive — the CLI remains fully functional with `study`, `list`, `stats`, `help`. The `gui` subcommand is an additional interface, not a replacement.
- **Complexity Tracking**: Documented below.

### Gate 3: Module Separation (PIII)
- **Status**: ✅ PASS (with extension)
- **Verification**: The existing parser/core/CLI separation is preserved. A new `gui` layer is added alongside CLI:
  - **Parser layer**: unchanged — reads Markdown, produces card objects
  - **Core layer**: unchanged — session logic, scoring
  - **GUI server layer**: new — HTTP server, delegates to parser + core
  - **GUI UI layer**: new — React SPA (separate module, communicates with server via JSON API)
  Module Separation is extended, not violated.

### Gate 4: Test-First Discipline (PIV — NON-NEGOTIABLE)
- **Status**: ✅ PASS
- **Verification**: Applies to all new GUI code (server + React components). Minimum 90% coverage on the GUI server layer. React component tests required for all interactive components.

### Gate 5: Minimal Dependencies & YAGNI (PV)
- **Status**: ⚠️ OVERRIDDEN (user-requested) — partially
- **Justification**: React and its toolchain are significant dependencies, explicitly requested by the user. The override is scoped:
  - **Core/parser modules**: ZERO new runtime dependencies (P5 still in full effect)
  - **CLI module**: ZERO new runtime dependencies
  - **GUI server module**: Uses Node.js built-in `http` module — zero external runtime dependencies
  - **React SPA**: React 18+ is the major new dependency — justified by the user requirement
  - **Dev dependencies**: Vite, @testing-library/react are dev-only, not in production bundle
- **Complexity Tracking**: Documented below.

### Gate 6: Technology Stack (Constitution §Tech Stack)
- **Status**: ⚠️ OVERRIDDEN (user-requested)
- **Justification**: Adding React + Vite to the build toolchain and a web GUI to the project type. The existing stack (TypeScript strict, Vitest, biome) remains. The override is additive, not replacement.

### Gate Summary
All gates pass (2 overridden per user request, 4 pass). Complexity Tracking documents the overrides. Proceed to Phase 0.

### Post-Design Re-Evaluation (Phase 1 Complete)

- **Gate 1 (Markdown-First)**: ✅ Still PASS. All data stored in Markdown files. JSON API is transport only.
- **Gate 2 (CLI Experience)**: ✅ OVERRIDE still justified. CLI unchanged; GUI is additive.
- **Gate 3 (Module Separation)**: ✅ PASS. GUI server layer added as `src/gui/`, React SPA as separate `gui/` module. No cross-layer pollution.
- **Gate 4 (Test-First)**: ✅ PASS. GUI server and React components have dedicated test suites planned.
- **Gate 5 (Minimal Dependencies)**: ✅ Override scoped to `gui/` only. Core/parser/CLI remain dependency-free.
- **Gate 6 (Technology Stack)**: ✅ OVERRIDE still justified. React + Vite added as dev toolchain only.

No new violations introduced by Phase 1 design artifacts.

## Project Structure

### Documentation (this feature)

```text
specs/002-react-gui-interface/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
study-cards-cli/
├── src/
│   ├── cli/             (existing — unchanged)
│   ├── core/            (existing — unchanged)
│   ├── parser/          (existing — unchanged, may add save/write capability)
│   └── gui/             (new)
│       ├── server.ts    (HTTP server, serves SPA + JSON API)
│       └── api/
│           ├── cards.ts (CRUD endpoints for cards)
│           └── session.ts (study session endpoints)
├── gui/                 (new — React SPA source)
│   ├── src/
│   │   ├── components/
│   │   │   ├── CardFlip.tsx
│   │   │   ├── CardList.tsx
│   │   │   ├── StudySession.tsx
│   │   │   ├── Summary.tsx
│   │   │   └── CardEditor.tsx
│   │   ├── hooks/
│   │   │   ├── useCards.ts
│   │   │   └── useSession.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── tests/
│   ├── gui/             (new — GUI server + integration tests)
│   │   ├── server.test.ts
│   │   └── api.test.ts
│   ├── ... (existing tests)
├── package.json         (updated — add gui subcommand, gui build script)
├── tsconfig.json        (updated — project references for gui/)
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Principle II: CLI-only interface | User requested React GUI explicitly | CLI already exists and remains unchanged; GUI is additive |
| Principle V: Minimal dependencies (React) | React is the user-requested technology for the GUI | No simpler alternative satisfies the "React" requirement |
| Technology Stack: Added React + Vite | React requires a bundler (Vite) | Using a CDN-based React (no build step) eliminates type safety and component architecture benefits |
