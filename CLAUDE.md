# CLAUDE.md — GymTracker

## Project
Gym tracker app for managing workout plans, logging sets/weights during workouts, and tracking progress over time. Solo dev. Worldwide market.

**Stack**: Next.js 14+ App Router (PWA), Go API, PostgreSQL, Docker, AWS Lightsail.

**Current Phase**: Phase 0 — MVP (Plan management + workout logging + history)

## Vault: Persistent Agent Memory

This project uses an Obsidian-style vault at `vault/` as a persistent knowledge base across sessions.

### Structure
```
vault/
  _index.md              → Start here. Project overview + department links.
  architecture/          → Tech stack, schema, patterns, decisions
  product/               → Features, roadmap, specs
  business/              → Market, competitors, pricing
  design/                → UX patterns, design system
  operations/            → Execution plan, handoffs, session logs
```

### Session Protocol
1. **Start**: Run `/resume` to load context from vault
2. **During**: Reference vault notes for decisions and context. Update notes when making decisions.
3. **End**: Run `/wrap-up` to persist state for the next session

### How to Read the Vault
- Always read `vault/_index.md` first for orientation
- Read department `_index.md` for scoped context (not the full department)
- Drill into individual notes only when actively working on that topic
- Do NOT read all vault notes at once — context budget matters
- The vault summarizes `docs/`; use `docs/` for deep reference when needed

## Commands
- `/blueprint foundation` — Run foundation research (populates docs/ and vault/)
- `/blueprint <feature>` — Deep-dive a feature (creates spec + updates vault)
- `/resume` — Resume from last session (reads execution plan + latest handoff)
- `/wrap-up` — End session (updates execution plan, creates handoff note)
- `/research <topic>` — Deep-dive online research on any topic
- `/design-north <url>` — Extract design DNA from a reference website
- `/design-north-exec <site>` — Apply selected design choices from a reference

## Conventions
- English for all code and documentation
- kebab-case for file and directory names
- Vault notes use `[[wikilink]]` format for cross-references
- Vault notes use YAML frontmatter
- Feature statuses: `not-started` | `researched` | `specced` | `in-progress` | `done` | `blocked`
- Architecture statuses: `proposed` | `decided` | `implemented` | `deprecated`
- **UI work**: Always use `/frontend-design` skill when creating or updating UI components/pages. Read `vault/design/` notes for design system context before implementing. **After implementing**, verify with preview tools: start the dev server, then use `preview_snapshot`, `preview_inspect`, `preview_console_logs`, and `preview_screenshot` to confirm the UI renders correctly, has no console errors, and matches the design intent. Fix any issues found before marking the task as done.

## Key Architecture Decisions

### Stack (Decided)
- **Frontend**: Next.js 14+ App Router as PWA (not native app)
- **Backend**: Go with clean layered architecture (handlers → services → repositories)
- **Database**: PostgreSQL with application-level multi-tenancy (not RLS for MVP)
- **Deployment**: Docker + AWS Lightsail (migrate to ECS when scaling needed)
- **Database Driver**: pgx/v5 (not lib/pq or GORM)

### Authentication (Decided)
- JWT with HTTPOnly cookies (XSS protection, not localStorage)
- Access token: 15 minutes, Refresh token: 7 days with rotation
- CORS: Explicit origin whitelist (no wildcards)
- Rate limiting: 10 req/sec general, 3 req/sec auth

### Offline-First (Decided)
- Service Worker: NetworkFirst for APIs, CacheFirst for assets
- IndexedDB: Workout plans, exercise history (90 days), pending sync queue
- Background sync for pending operations when online
- Full functionality without internet connection

### Performance (Decided)
- BRIN indexes for time-series data (workouts) - 99% space savings
- B-tree indexes for user lookups and exercise history
- Virtual scrolling for long exercise lists
- Connection pooling: (CPU cores × 2) + 1

### UX Principles (Decided)
- Dark mode only: #121212 background, #A78BFA purple primary
- 1-3 tap maximum per set logging (Strong pattern)
- Bottom tab navigation (65% better engagement vs hamburger menu)
- 48dp minimum touch targets for in-workout actions
- Auto-starting rest timer after set completion

See `vault/architecture/_index.md` and `docs/foundation/tech-architecture.md` for full details.

## Documentation
- `vault/` — Compressed, agent-optimized knowledge base (read this first)
- `docs/foundation/` — Full research documents (deep reference)
- `docs/features/<name>/` — Feature specs and implementation plans
- `docs/foundation/PROJECT.md` — Master project blueprint
