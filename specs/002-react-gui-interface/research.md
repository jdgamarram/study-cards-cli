# Research: React GUI Interface

## Technology Decisions

### Decision 1: Local HTTP Server Strategy

- **Decision**: Use Node.js built-in `http` module to serve the React SPA and expose a JSON API. The server is started by the CLI subcommand `study-cards gui`.
- **Rationale**: Zero external runtime dependencies. The built-in `http` module is sufficient for a local single-user server with simple CRUD operations. No Express/Fastify needed at this scale.
- **Alternatives Considered**:
  - **Express**: Well-known but adds a dependency. Overkill for a local-only, single-user server with 3-5 endpoints.
  - **Fastify**: Faster but same overkill argument. Adds build complexity.
  - **Static file server via `npx serve`**: External dependency, can't embed custom API endpoints.

### Decision 2: React SPA Bundler

- **Decision**: Vite with React plugin.
- **Rationale**: Industry standard for React SPAs. Fast HMR for development, efficient production builds. TypeScript support out of the box. Small output size.
- **Alternatives Considered**:
  - **Create React App**: Deprecated, no longer recommended.
  - **Next.js**: Overkill for a single-page local app. Adds routing complexity and server-side rendering we don't need.
  - **Parcel**: Viable alternative but smaller ecosystem for React.
  - **No bundler (CDN React)**: Loses TypeScript, JSX transpilation, and component architecture. Not viable for a quality GUI.

### Decision 3: React Component Architecture

- **Decision**: Functional components with hooks. No external state management library (React built-in useState/useContext sufficient for single-user app).
- **Rationale**: The app has simple state (current card, study session progress, deck list). React's built-in state management is sufficient. Adding Redux/Zustand would violate YAGNI.
- **Alternatives Considered**:
  - **Zustand**: Simple but unnecessary for this scale.
  - **Redux**: Way too heavy for 3-4 screens.
  - **React Query / TanStack Query**: Useful if we had complex server state, but our API is local and synchronous.

### Decision 4: Styling Approach

- **Decision**: Plain CSS with CSS modules (scoped styles per component).
- **Rationale**: Zero additional dependencies. CSS modules provide scoping without a runtime cost. The app has a small number of components, so a CSS-in-JS library or Tailwind would add complexity without proportional benefit.
- **Alternatives Considered**:
  - **Tailwind CSS**: Excellent but adds build configuration and a utility-class learning curve. Good for larger apps.
  - **Styled Components / Emotion**: Runtime CSS-in-JS adds bundle size. Not justified for <10 components.
  - **MUI / shadcn/ui**: Pre-built component libraries. Would speed up development but add significant bundle size. Acceptable as a future optimization.

### Decision 5: Markdown Round-Trip Editing

- **Decision**: The JSON API for updating cards operates at the card level. The server reads the Markdown file, modifies the specific card's content, and writes the file back preserving all formatting (headings, blank lines, ordering). The parser module is extended with a `writeCards()` function.
- **Rationale**: Preserving Markdown formatting is critical (FR-012). Modifying the file at the line/paragraph level (rather than regenerating from scratch) prevents data loss and maintains compatibility with hand-edited files.
- **Alternatives Considered**:
  - **Regenerate from JSON**: Simple but loses formatting, comments, and ordering that users may have manually added.
  - **AST-based editing**: Parse to AST, modify, serialize back. Most robust but significantly more complex. Overkill for `## `-delimited cards with simple content.

### Decision 6: Testing Strategy

- **Decision**:
  - **GUI server**: Vitest unit tests for API endpoints (same as existing CLI tests).
  - **React components**: @testing-library/react for component-level tests (render, interact, assert).
  - **End-to-end**: Playwright for headless browser tests that verify the full flow (launch server, open browser, study cards). Run against the built SPA.
- **Rationale**: @testing-library/react encourages testing from the user's perspective (not implementation details). Playwright provides reliable browser automation for integration testing.
- **Alternatives Considered**:
  - **Cypress**: Heavier, slower setup. Better for complex CI pipelines.
  - **Enzyme**: Deprecated, replaced by @testing-library/react.
  - **Vitest browser mode**: Experimental. Could replace Playwright in the future but not stable enough yet.

## Integration Patterns

### CLI ↔ GUI Server

The `study-cards gui [file]` subcommand:
1. Validates the file argument
2. Starts an HTTP server on a random available port
3. Opens the default browser to `http://localhost:{port}`
4. Waits for the server to close (when the user presses Ctrl+C or closes the browser — handled by keep-alive detection)

The server exposes:
- `GET /` — serves the React SPA (index.html + static assets)
- `GET /api/cards` — returns all cards from the loaded Markdown file
- `POST /api/cards` — creates a new card
- `PUT /api/cards/:id` — updates a card
- `DELETE /api/cards/:id` — deletes a card
- `POST /api/session/start` — starts a study session (returns first card)
- `POST /api/session/answer` — submits an answer (returns feedback + next card)
- `GET /api/session/summary` — returns session summary

### GUI Server ↔ Core/Parser

The server imports and delegates to existing modules:
- `parser.parseCards(filePath)` — load cards
- `parser.writeCards(filePath, cards)` — save cards (new function)
- `core.createSession(cards)` — create study session
- `core.submitAnswer(session, cardId, answer)` — evaluate answer, get next card
- `core.getSummary(session)` — get session results

## Performance Considerations

- The pre-built React SPA (HTML + JS + CSS) is typically <100KB gzipped. Served from localhost, load time is negligible.
- For 1000+ card decks, the JSON API response (<1MB) loads in under 500ms over localhost. Virtual scrolling in the React component handles rendering.
- The HTTP server uses Node.js `http` module with no overhead. A single-user server handling <10 requests per second is trivially within capacity.

## Security Considerations

- The server binds to `127.0.0.1` only (not accessible from other machines).
- A random available port is chosen to avoid conflicts.
- No authentication is needed (single-user, local-only).
- Input validation on all API endpoints prevents malformed data from corrupting the Markdown file.
