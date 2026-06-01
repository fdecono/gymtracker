---
title: Execution Plan
type: execution-plan
current-phase: "Phase 1 — Mobile App (Expo/React Native)"
last-updated: 2026-06-01
pivot-date: 2026-05-08
pivot-reason: "Switched from Next.js PWA to Expo for native mobile UX"
session: 6
---

# Execution Plan

**MAJOR PIVOT (2026-05-08)**: Switched from Next.js PWA + Capacitor to **Expo (React Native)** for native mobile experience. Web frontend archived for reference.

**SECOND MAJOR PIVOT (2026-05-26)**: Switched from v1 schema to **v2 design specification** with 4 prescription types, Exercise Library, and enhanced PR tracking.

---

## Phase 0 — Foundation (Backend + Research)

| ID | Task | Status | Completed | Notes |
|----|------|--------|-----------|-------|
| 0.1 | Foundation research (/blueprint foundation) | done | 2026-05-06 | Still valid |
| 0.2 | Database schema design (PostgreSQL) | done | 2026-05-07 | Still valid |
| 0.3 | Go API architecture setup | done | 2026-05-07 | Still valid |
| 0.4 | ~~Next.js PWA setup~~ | archived | 2026-05-07 | Superseded by Expo |
| 0.5 | Backend implementation (Go + PostgreSQL) | done | 2026-05-07 | Still valid |
| 0.6 | ~~Frontend implementation (Next.js PWA)~~ | archived | 2026-05-07 | Superseded by Expo |
| 0.7 | Docker containerization (backend) | done | 2026-05-08 | Still valid |
| 0.8 | AWS Lightsail deployment setup | not-started | — | Backend only |
| 0.9 | Design system handoff analysis | done | 2026-05-08 | Tokens reusable in RN |

---

## Phase 1 — Mobile App (Expo/React Native)

### 1A. Expo Setup & Foundation

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1A.1 | Initialize Expo project (Expo Router + TypeScript) | done | 2026-05-25 | — | 1A.2, 1A.3 |
| 1A.2 | Configure Expo SQLite (local storage) | done | 2026-05-25 | 1A.1 | 1A.4 |
| 1A.3 | Port design tokens to React Native StyleSheet | done | 2026-05-25 | 1A.1 | 1B.* |
| 1A.4 | Implement API client + offline sync queue | not-started | — | 1A.2 | 1B.* |
| 1A.5 | Create shared components (Button, Card, Input) | done | 2026-05-25 | 1A.3 | 1B.* |
| 1A.6 | **V2 Schema Migration (4 prescription types)** | done | 2026-05-26 | 1A.2 | 1E.* |

### 1B. Core Screens (MVP Flow - v1 Schema)

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1B.1 | Home screen (Today's plan + Saved plans list) | done | 2026-05-25 | 1A.5 | 1B.4 |
| 1B.2 | Message parser (WhatsApp → JSON) | done | 2026-05-25 | 1A.4 | 1B.3 |
| 1B.3 | ~~Upload screen (Paste + Manual modes)~~ | archived | — | — | Superseded by v2 |
| 1B.4 | ~~Workout preview screen (Sections + Floating CTA)~~ | archived | — | — | Superseded by v2 |
| 1B.5 | ~~Active workout - List variant (w/ ActiveHeader)~~ | archived | — | — | Superseded by v2 |
| 1B.6 | ~~Session summary screen (Metrics + PR callout)~~ | archived | — | — | Superseded by v2 |
| 1B.7 | ~~History screen (This week + Session list)~~ | archived | — | — | Superseded by v2 |
| 1B.8 | ~~Session detail screen (Per-section sets)~~ | archived | — | — | Superseded by v2 |

### 1E. V2 Design Implementation (New Build Order)

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1E.1 | **Exercise Library (CRUD + Search)** | done | 2026-05-26 | 1A.6 | 1E.2 |
| 1E.2 | **Plan Builder (Manual + Picker)** | done | 2026-05-26 | 1E.1 | 1E.3 |
| 1E.3 | **Prescription Editor (4 types)** | done | 2026-05-26 | 1E.2 | 1E.4 |
| 1E.4 | **Active Session (Type-aware loggers)** | done | 2026-05-27 | 1E.3 | 1E.5 |
| 1E.5 | **Session Summary + PR Detection** | done | 2026-05-27 | 1E.4 | 1E.6 |
| 1E.6 | **History (Sessions + PR highlight)** | done | 2026-05-27 | 1E.5 | 1E.7 |
| 1E.7 | **Progress + Records Screen** | done | 2026-05-27 | 1E.6 | 1C.* |

### 1C. Advanced Features

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1C.1 | Progress charts (Volume + e1RM + PRs) | not-started | — | 1E.7 | — |
| 1C.2 | Active workout - Focus variant | not-started | — | 1E.4 | — |
| 1C.3 | Active workout - Ledger variant | not-started | — | 1E.4 | — |
| 1C.4 | Haptic feedback (set complete, PR achieved) | done | 2026-05-28 | 1E.4 | — |
| 1C.5 | ~~Rest timer with notifications~~ | skipped | — | — | Not worth effort |
| 1C.6 | Animations + gestures (pull-to-refresh, empty states) | done | 2026-05-28 | 1E.7 | — |
| 1C.7 | Splash screen animation | done | 2026-05-28 | — | — |

### 1D. iOS Build & Distribution

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1D.1 | Local iOS build (free Apple Developer) | done | 2026-06-01 | 1E.7 | — |
| 1D.2 | EAS Build configuration (iOS) | not-started | — | 1E.7 | 1D.3 |
| 1D.3 | App Store Connect setup | not-started | — | 1D.2 | 1D.4 |
| 1D.4 | TestFlight distribution | not-started | — | 1D.3 | — |
| 1D.5 | EAS Update setup (OTA updates) | not-started | — | 1D.2 | — |

### 1F. Content & Data

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1F.1 | Seed exercise library (65 exercises) | done | 2026-06-01 | 1E.1 | 1F.2 |
| 1F.2 | Seed workout routines (10 days) | done | 2026-06-01 | 1F.1 | — |
| 1F.3 | Update seed data for v2 schema | done | 2026-06-01 | 1A.6 | — |

---

## Dependency Graph

### Phase 1 V2 Flow
```
1A.6 V2 Schema Migration ✓ DONE
 └─► 1E.1 Exercise Library ✓ DONE
      └─► 1E.2 Plan Builder ✓ DONE
           └─► 1E.3 Prescription Editor ✓ DONE
                └─► 1E.4 Active Session (Type-aware) ✓ DONE
                     └─► 1E.5 Session Summary + PRs ✓ DONE
                          └─► 1E.6 History ✓ DONE
                               └─► 1E.7 Progress + Records ✓ DONE
                                    ├─► 1C.* Advanced features [NEXT]
                                    └─► 1D.1 iOS build
```

**Critical path**: 1C.* Polish → 1D.3 (TestFlight)

---

## Unblocked Now
- **1C.***: Advanced Features (charts, alternative views)
- **1D.2**: EAS Build (after local build success)
- **1D.3**: TestFlight distribution (requires $99 Apple Developer Program)

## Blocked
- None

---

## Known Issues (Open)

### High Priority
None - All critical features implemented!

### Medium Priority
1. **Parser tab hidden** - WhatsApp parser functionality disabled for now
2. **Weekly certificate rebuild** - Free Apple Developer certs expire every 7 days

### Low Priority
3. **Metro/Backend port conflict** - Backend on 8081 conflicts with Metro; workaround: stop backend when running app
4. **No emoji support** - App renders emoji as '[?]' - all emojis removed per user request

## Known Issues (Resolved)
1. ✅ Exercise creation failing - Fixed schema column mismatch (muscle_group → muscle, description → notes)
2. ✅ Exercise not appearing after creation - Fixed useFocusEffect refresh
3. ✅ Plan builder navigation loop - Fixed router.replace() → router.back() + param clearing
4. ✅ Number input UX (can't clear field) - Fixed with empty string support + onBlur defaults + selectTextOnFocus
5. ✅ Duplicate exercise ID constraint - Fixed ID generation with section/exercise indices
6. ✅ Plan Builder lacks prescription types - Fixed with complete 4-type prescription editor
7. ✅ Touch events blocked by absolute containers - Fixed with pointerEvents: 'box-none'
8. ✅ Session save failing (schema mismatch) - Fixed rx_data JSON storage + row_index column
9. ✅ Session summary grid layout broken - Fixed calc() to dynamic width calculation
10. ✅ Emoji rendering as '[?]' - All emojis removed, replaced with text/visual indicators
11. ✅ No edit existing plan functionality - Added full plan management (edit/delete/duplicate/preview/set active)
12. ✅ NaN values in prescription editor - Fixed state initialization with type guards
13. ✅ Parser tab visible - Hidden from navigation (href: null)
14. ✅ Seed data disabled - Implemented v2-compatible seed with 65 exercises + 10 workout routines
15. ✅ savePlan only handles 'sets' prescriptions - Updated to support all 4 prescription types (sets, emom, duration, amrap)

---

## Decision Log

### 2026-05-26: Pivot to V2 Design Specification
**Rationale**:
- User received complete v2 design handoff from ClaudeDesign team
- V2 introduces 4 prescription types (sets, emom, duration, amrap) vs v1's single type
- V2 separates Workout (template) from Session (execution) for better data model
- V2 adds Exercise Library for reusable movements
- V2 improves PR tracking with session deep-links and e1RM trends

**Implementation approach**:
- ✅ Migrated database schema to v2 (added prescription columns, session tables)
- ✅ Built Exercise Library (create, edit, search by muscle group)
- ✅ Built Plan Builder (manual only, sections + exercises)
- ✅ Built Prescription Editor for 4 types (sets, emom, duration, amrap)
- ⏳ Need to build Active Session for type-aware logging

**Trade-offs accepted**:
- ❌ Discarded v1 screens (Upload, Workout Preview, Active Workout)
- ❌ Parser temporarily shelved (focus on manual builder first)
- ✅ Better long-term data model
- ✅ More flexible workout prescription system
- ✅ Cleaner separation of concerns

### 2026-05-08: Pivot to Expo
**Rationale**:
- Gym tracking is 100% mobile use case
- Native UX critical for workout logging (haptics, gestures, speed)
- PWA + Capacitor = wrapped web app, not truly native
- Expo provides better mobile DX than Next.js + Capacitor
- Similar development timeline for better end result

**Trade-offs accepted**:
- ❌ Discard 2 days of Next.js frontend work
- ❌ No web version (mobile-only)
- ❌ App Store review process
- ✅ Native performance + UX
- ✅ Better offline capabilities
- ✅ Expo's ecosystem (EAS, OTA updates)

**Preserved assets**:
- ✅ Backend (Go API + PostgreSQL)
- ✅ Design handoff (adaptable to RN)
- ✅ Design tokens (colors, spacing, typography)
- ✅ Database schema (section-based model)
- ✅ Message parser logic
