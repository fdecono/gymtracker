---
title: Execution Plan
type: execution-plan
current-phase: "Phase 1 — Design System Implementation"
last-updated: 2026-05-08
---

# Execution Plan

## Phase 0 — MVP (Plan management + workout logging + history)

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 0.1 | Foundation research (/blueprint foundation) | done | 2026-05-06 | — | 0.2, 0.3, 0.4 |
| 0.2 | Database schema design (PostgreSQL) | done | 2026-05-07 | 0.1 | 0.5 |
| 0.3 | Go API architecture setup | done | 2026-05-07 | 0.1 | 0.5 |
| 0.4 | Next.js PWA setup | done | 2026-05-07 | 0.1 | 0.6 |
| 0.5 | Backend implementation (Go + PostgreSQL) | done | 2026-05-07 | 0.2, 0.3 | 0.7 |
| 0.6 | Frontend implementation (Next.js PWA) | done | 2026-05-07 | 0.4 | 0.7 |
| 0.7 | Docker containerization | done | 2026-05-08 | 0.5, 0.6 | 0.8 |
| 0.8 | AWS Lightsail deployment setup | not-started | — | 0.7 | 1.1 |

## Phase 1 — Design System Implementation (High-fidelity UI)

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1.1 | Schema migration: Section-based workouts | done | 2026-05-08 | 0.8 | 1.2, 1.3 |
| 1.2 | Message parser implementation | not-started | — | 1.1 | 1.4 |
| 1.3 | Home screen redesign (Today's plan card) | not-started | — | 1.1 | — |
| 1.4 | Upload screen (Paste + Manual modes) | not-started | — | 1.2 | — |
| 1.5 | Workout preview screen | not-started | — | 1.1 | 1.6 |
| 1.6 | Active workout - List variant | not-started | — | 1.5 | 1.7 |
| 1.7 | Session summary screen | not-started | — | 1.6 | — |
| 1.8 | Session detail screen | not-started | — | 1.6 | — |
| 1.9 | Progress charts (Weekly volume + e1RM) | not-started | — | 1.7 | — |
| 1.10 | Active workout - Focus variant | not-started | — | 1.6 | — |
| 1.11 | Active workout - Ledger variant | not-started | — | 1.6 | — |
| 1.12 | Polish (Animations + Rest timer + Offline) | not-started | — | 1.7 | — |

## Dependency Graph

### Phase 0 → Phase 1
```
0.1 Foundation Research ✓ DONE
 ├─► 0.2 Database schema design ✓ DONE
 │    └─► 0.5 Backend implementation ✓ DONE
 │         └─► 0.7 Docker containerization ✓ DONE
 │              └─► 0.8 AWS deployment [NEWLY UNBLOCKED]
 │                   └─► 1.1 Schema migration (sections) [Phase 1]
 ├─► 0.3 Go API architecture ✓ DONE
 │    └─► 0.5 Backend implementation ✓ DONE
 └─► 0.4 Next.js PWA setup ✓ DONE
      └─► 0.6 Frontend implementation ✓ DONE
           └─► 0.7 Docker containerization ✓ DONE
```

### Phase 1 Internal Dependencies
```
1.1 Schema migration (sections) ✓ DONE
 ├─► 1.2 Message parser [NEWLY UNBLOCKED]
 │    └─► 1.4 Upload screen
 ├─► 1.3 Home screen redesign [NEWLY UNBLOCKED]
 └─► 1.5 Workout preview [NEWLY UNBLOCKED]
      └─► 1.6 Active workout (List)
           ├─► 1.7 Session summary
           │    ├─► 1.9 Progress charts
           │    └─► 1.12 Polish
           ├─► 1.8 Session detail
           ├─► 1.10 Active (Focus variant)
           └─► 1.11 Active (Ledger variant)
```

## Unblocked Now
- **0.8**: AWS Lightsail deployment (containerization complete)
- **1.2**: Message parser implementation (schema migration complete)
- **1.3**: Home screen redesign (schema migration complete)
- **1.5**: Workout preview screen (schema migration complete)

## Blocked (Phase 1)
- **1.4**: Blocked by 1.2 (needs parser logic)
- **1.6**: Blocked by 1.5 (preview → active flow)
- **1.7-1.12**: Blocked by 1.6 (core workout logging must work first)

## Known Issues (Open)
None

## Known Issues (Resolved)
None
