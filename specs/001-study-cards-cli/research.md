# Research: Flashcard Study CLI

## Technology Decisions

### Runtime: Node.js 22 LTS+
**Decision**: Node.js 22 LTS+
**Rationale**: Cross-platform, native file system API, built-in `readline` for terminal
interaction. No external runtime required.
**Alternatives**: Deno, Bun — less ecosystem maturity; Python — would require separate
runtime installation.

### Language: TypeScript 5.x (strict mode)
**Decision**: TypeScript 5.x with strict mode
**Rationale**: Type safety for the data model (Card, Session), self-documenting interfaces
between modules, compile-time error catching.
**Alternatives**: Plain JavaScript — loses type safety; Elm — overkill for CLI.

### Markdown Parsing
**Decision**: Custom parser using native Node.js `fs.readFileSync` + string splitting
**Rationale**: The format is simple (`## ` delimiters). A custom parser is ~50 lines,
avoids a dependency, and is trivially testable. Matches constitution P5 (YAGNI).
**Alternatives**: `marked`, `remark` — unnecessary dependencies for this use case.

### Answer Evaluation
**Decision**: Exact match (case-insensitive, trimmed)
**Rationale**: Simple, predictable, testable. Per spec clarification Q1.
**Alternatives**: Substring/keyword match — more fragile, harder to test.

### Testing: Vitest
**Decision**: Vitest with native ESM support
**Rationale**: Fast, Jest-compatible API, native TypeScript support via `tsx`.
**Alternatives**: Jest — slower, more configuration; Mocha — less integrated.

### Terminal Interaction
**Decision**: Native Node.js `readline` module (promisified)
**Rationale**: No dependencies needed for basic prompt/response. Constitution P5.
**Alternatives**: `inquirer`, `enquirer` — nice but add weight for a 2-prompt flow.

### CLI Argument Parsing
**Decision**: Native `process.argv` for v1, add `commander` only if surface grows
**Rationale**: Single argument (`<file-path>`). Native parsing is 3 lines.
**Alternatives**: `commander`, `yargs` — justified only with 3+ subcommands.

### Output Formatting
**Decision**: Native `console.log`/`console.error`. Color via `chalk` only if needed.
**Rationale**: Plain text is fine for v1. Colors are nice-to-have.
**Alternatives**: `chalk`, `kleur` — minimal deps if added later.

## Architecture Pattern

**Decision**: Three-layer module separation (parser → core → CLI)
**Rationale**: Each layer is independently testable by injecting its dependencies.
Core has zero I/O. Parser takes a string, returns Card[]. CLI handles all terminal I/O.
**Alternatives**: Monolithic — harder to test; hexagonal architecture — over-engineered.
