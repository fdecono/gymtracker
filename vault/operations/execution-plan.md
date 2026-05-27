---
title: Execution Plan
type: execution-plan
current-phase: "Phase 1 — Mobile App (Expo/React Native)"
last-updated: 2026-05-26
pivot-date: 2026-05-08
pivot-reason: "Switched from Next.js PWA to Expo for native mobile UX"
session: 3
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
| 1E.4 | **Active Session (Type-aware loggers)** | not-started | — | 1E.3 | 1E.5 |
| 1E.5 | **Session Summary + PR Detection** | not-started | — | 1E.4 | 1E.6 |
| 1E.6 | **History (Sessions + PR highlight)** | not-started | — | 1E.5 | 1E.7 |
| 1E.7 | **Progress + Records Screen** | not-started | — | 1E.6 | 1C.* |

### 1C. Advanced Features

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1C.1 | Progress charts (Volume + e1RM + PRs) | not-started | — | 1E.7 | — |
| 1C.2 | Active workout - Focus variant | not-started | — | 1E.4 | — |
| 1C.3 | Active workout - Ledger variant | not-started | — | 1E.4 | — |
| 1C.4 | Haptic feedback (set complete, PR achieved) | not-started | — | 1E.4 | — |
| 1C.5 | Rest timer with notifications | not-started | — | 1E.4 | — |
| 1C.6 | Animations + gestures (swipe, pull-to-refresh) | not-started | — | 1E.7 | — |

### 1D. iOS Build & Distribution

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1D.1 | EAS Build configuration (iOS) | not-started | — | 1E.7 | 1D.2 |
| 1D.2 | App Store Connect setup | not-started | — | 1D.1 | 1D.3 |
| 1D.3 | TestFlight distribution | not-started | — | 1D.2 | — |
| 1D.4 | EAS Update setup (OTA updates) | not-started | — | 1D.1 | — |

---

## Dependency Graph

### Phase 1 V2 Flow
```
1A.6 V2 Schema Migration ✓ DONE
 └─► 1E.1 Exercise Library ✓ DONE
      └─► 1E.2 Plan Builder ✓ DONE
           └─► 1E.3 Prescription Editor ✓ DONE
                └─► 1E.4 Active Session (Type-aware) [NEXT]
                     └─► 1E.5 Session Summary + PRs
                          └─► 1E.6 History
                               └─► 1E.7 Progress + Records
                                    ├─► 1C.* Advanced features
                                    └─► 1D.1 iOS build
```

**Critical path**: 1E.4 → 1E.5 → 1E.6 → 1E.7 → 1D.3 (TestFlight)

---

## Unblocked Now
- **1E.4**: Active Session (Prescription Editor complete, all 4 types ready for logging)

## Blocked
- **1E.5+**: Blocked by 1E.4 (Active Session needed for session data)
- **1C.***: Blocked by 1E.7 (core v2 screens)
- **1D.***: Blocked by 1E.7 (core v2 screens complete)

---

## Known Issues (Open)

### High Priority
1. **No Active Session implementation** - Need type-aware loggers for all 4 prescription types
2. **Seed data disabled** - Old v1 seed data conflicts with v2 schema; needs updating

### Medium Priority
3. **No workout preview screen yet** - Need to implement v2 workout detail screen
4. **No edit existing plan functionality** - Can only create new plans, not edit saved ones

### Low Priority
5. **Metro port mismatch** - Backend on 8081, Metro on 8084 (cosmetic, doesn't affect functionality)

## Known Issues (Resolved)
1. ✅ Exercise creation failing - Fixed schema column mismatch (muscle_group → muscle, description → notes)
2. ✅ Exercise not appearing after creation - Fixed useFocusEffect refresh
3. ✅ Plan builder navigation loop - Fixed router.replace() → router.back() + param clearing
4. ✅ Number input UX (can't clear field) - Fixed with empty string support + onBlur defaults
5. ✅ Duplicate exercise ID constraint - Fixed ID generation with section/exercise indices
6. ✅ Plan Builder lacks prescription types - Fixed with complete 4-type prescription editor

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
