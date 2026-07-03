<!--
  Sync Impact Report
  Version change: N/A (template) → 1.0.0
  Modified principles: N/A (first constitution)
  Added sections: All (Core Principles I–V, Technology Stack, Development Workflow, Governance)
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ No change needed
    - .specify/templates/spec-template.md ✅ No change needed
    - .specify/templates/tasks-template.md ✅ No change needed
  Follow-up TODOs: None
-->

# Markdown Flashcards CLI Constitution

## Core Principles

### I. Markdown-First Data
Flashcards MUST be stored as plain Markdown files — one card per file or a deck as
a single `.md` with `---` or `##` delimiters. No databases, JSON, YAML, or binary
formats for card storage. The filesystem IS the database. This keeps data portable,
editable in any text editor, and trivially version-controllable.

### II. Simple CLI Experience
The CLI MUST have a minimal command surface (`study`, `list`, `stats`, `help`).
Output MUST go to stdout (plain/colorized text), errors MUST go to stderr.
Interactive prompts are acceptable for study sessions. Exit codes MUST follow Unix
conventions (0 success, 1 error). The user MUST never need a config file to get
started.

### III. Module Separation
The codebase MUST separate three concerns:
- **Parser layer**: reads Markdown, produces card objects (no I/O logic)
- **Core layer**: session logic, scoring, spaced repetition (no I/O, no CLI)
- **CLI layer**: terminal interaction, argument parsing, display (thin, delegates to core)
This ensures each layer is independently testable and replaceable.

### IV. Test-First Discipline (NON-NEGOTIABLE)
Tests MUST be written before implementation for every module or fix.
Red-Green-Refactor cycle:
- Write a failing test (Red)
- Write minimal code to pass (Green)
- Refactor while keeping tests green
Test runner: Vitest. Minimum coverage on parser and core layers: 90%.

### V. Minimal Dependencies & YAGNI
Zero runtime dependencies for the core module. CLI may use small, focused packages
(e.g., `commander` for args, `chalk` for colors). Do NOT add a dependency before
proving it saves more complexity than it adds. Every dependency MUST be justified
in a code comment at the import site.

## Technology Stack

**Runtime**: Node.js 22 LTS+
**Language**: TypeScript 5.x (strict mode enabled)
**Dev runner**: `tsx` for development, `tsc` for production builds
**Testing**: Vitest (unit + integration), no test framework in production bundle
**Linting**: `biome` (format + lint) — run before every commit
**Package manager**: pnpm (preferred) or npm
**Output**: Compiled to CommonJS + ESM in `dist/`

## Development Workflow

1. **Feature flow**: Spec → Plan → Tasks → Implement → Test → Converge
2. **Commit discipline**:
   - One logical change per commit
   - Convention: `type(scope): message` (e.g., `feat(parser): support nested decks`)
   - Run `pnpm lint` and `pnpm test` before every commit
3. **Incremental delivery**: Each user story delivers independently testable value.
   No speculative architecture. Build the smallest thing that works, then iterate.
4. **Complexity justification**: Any deviation from YAGNI (P5) or Module Separation
   (P3) MUST be documented in the implementation plan's Complexity Tracking table.

## Governance

This constitution defines non-negotiable rules for the project. Amendments require:
1. A PR that modifies this file
2. Rationale section explaining why the principle must change
3. Approval from at least one other contributor

**Versioning policy**:
- MAJOR: Backward-incompatible governance changes (principle removals/redefinitions)
- MINOR: New principles or materially expanded guidance
- PATCH: Clarifications, typo fixes, non-semantic refinements

**Compliance**: Every PR MUST be reviewed against this constitution. Violations
detected during review MUST be either fixed or explicitly justified in the
Complexity Tracking section of the plan. The constitution is the authoritative
source — it supersedes any informal practice or tool-specific guidance.

**Version**: 1.0.0 | **Ratified**: 2026-06-26 | **Last Amended**: 2026-06-26
