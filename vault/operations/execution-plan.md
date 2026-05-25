---
title: Execution Plan
type: execution-plan
current-phase: "Phase 1 — Mobile App (Expo/React Native)"
last-updated: 2026-05-08
pivot-date: 2026-05-08
pivot-reason: "Switched from Next.js PWA to Expo for native mobile UX"
---

# Execution Plan

**MAJOR PIVOT (2026-05-08)**: Switched from Next.js PWA + Capacitor to **Expo (React Native)** for native mobile experience. Web frontend archived for reference.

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
| 1A.1 | Initialize Expo project (Expo Router + TypeScript) | not-started | — | — | 1A.2, 1A.3 |
| 1A.2 | Configure Expo SQLite (local storage) | not-started | — | 1A.1 | 1A.4 |
| 1A.3 | Port design tokens to React Native StyleSheet | not-started | — | 1A.1 | 1B.* |
| 1A.4 | Implement API client + offline sync queue | not-started | — | 1A.2 | 1B.* |
| 1A.5 | Create shared components (Button, Card, Input) | not-started | — | 1A.3 | 1B.* |

### 1B. Core Screens (MVP Flow)

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1B.1 | Home screen (Today's plan + Saved plans list) | not-started | — | 1A.5 | 1B.4 |
| 1B.2 | Message parser (WhatsApp → JSON) | not-started | — | 1A.4 | 1B.3 |
| 1B.3 | Upload screen (Paste + Manual modes) | not-started | — | 1B.2 | 1B.4 |
| 1B.4 | Workout preview screen (Sections + Floating CTA) | not-started | — | 1B.1, 1B.3 | 1B.5 |
| 1B.5 | Active workout - List variant (w/ ActiveHeader) | not-started | — | 1B.4 | 1B.6 |
| 1B.6 | Session summary screen (Metrics + PR callout) | not-started | — | 1B.5 | 1B.7 |
| 1B.7 | History screen (This week + Session list) | not-started | — | 1B.6 | 1B.8 |
| 1B.8 | Session detail screen (Per-section sets) | not-started | — | 1B.7 | — |

### 1C. Advanced Features

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1C.1 | Progress charts (Volume + e1RM + PRs) | not-started | — | 1B.7 | — |
| 1C.2 | Active workout - Focus variant | not-started | — | 1B.5 | — |
| 1C.3 | Active workout - Ledger variant | not-started | — | 1B.5 | — |
| 1C.4 | Haptic feedback (set complete, PR achieved) | not-started | — | 1B.5 | — |
| 1C.5 | Rest timer with notifications | not-started | — | 1B.5 | — |
| 1C.6 | Animations + gestures (swipe, pull-to-refresh) | not-started | — | 1B.8 | — |

### 1D. iOS Build & Distribution

| ID | Task | Status | Completed | Depends On | Blocks |
|----|------|--------|-----------|------------|--------|
| 1D.1 | EAS Build configuration (iOS) | not-started | — | 1B.8 | 1D.2 |
| 1D.2 | App Store Connect setup | not-started | — | 1D.1 | 1D.3 |
| 1D.3 | TestFlight distribution | not-started | — | 1D.2 | — |
| 1D.4 | EAS Update setup (OTA updates) | not-started | — | 1D.1 | — |

---

## Dependency Graph

### Phase 0 → Phase 1
```
0.1 Foundation Research ✓ DONE
 ├─► 0.2 Database schema ✓ DONE
 │    └─► 0.5 Backend API ✓ DONE
 │         └─► 0.7 Docker ✓ DONE
 │              └─► 0.8 AWS deployment [UNBLOCKED]
 ├─► 0.3 Go API architecture ✓ DONE
 │    └─► 0.5 Backend API ✓ DONE
 └─► 0.9 Design handoff ✓ DONE
      └─► 1A.1 Expo setup [NEXT]
```

### Phase 1 Internal Dependencies
```
1A.1 Expo init [NEXT]
 ├─► 1A.2 SQLite setup
 │    └─► 1A.4 API client + sync
 │         └─► 1B.* All screens
 ├─► 1A.3 Design tokens
 │    └─► 1A.5 Shared components
 │         └─► 1B.* All screens
 └─► 1A.5 Shared components
      └─► 1B.1 Home screen
           └─► 1B.4 Workout preview
                └─► 1B.5 Active workout
                     └─► 1B.6 Session summary
                          └─► 1B.7 History
                               └─► 1B.8 Session detail
                                    ├─► 1C.1 Progress charts
                                    └─► 1D.1 iOS build
```

**Critical path**: 1A.1 → 1A.3 → 1A.5 → 1B.1 → 1B.4 → 1B.5 → 1B.6 → 1B.7 → 1B.8 → 1D.3 (TestFlight)

---

## Unblocked Now
- **1A.1**: Expo project initialization (all Phase 0 dependencies met)

## Blocked
- **1A.2-1A.5**: Blocked by 1A.1 (Expo setup)
- **1B.***: Blocked by 1A.5 (shared components)
- **1C.***: Blocked by 1B.8 (core screens)
- **1D.***: Blocked by 1B.8 (core screens complete)

---

## Archived Work (Phase 0 Next.js Frontend)

The following work was completed but is now archived as reference:
- ✅ Next.js 14 App Router setup
- ✅ Tailwind CSS + design tokens (web)
- ✅ IndexedDB schema (v2 with sections)
- ✅ Home screen (web)
- ✅ Plans page (web)
- ✅ History page (web)
- ✅ Workout page (web)

**Status**: Archived in `frontend-web-archived/` (if preserved) or discarded.

**Reusable assets**:
- Design system tokens (colors, typography, spacing) → Port to RN StyleSheet
- API hooks pattern → Port to React Native
- Message parser regex → Reuse directly
- Database schema logic → Port to expo-sqlite

---

## Technology Stack Changes

### Before (Next.js PWA)
- Next.js 14 App Router
- React 19
- Tailwind CSS v4
- IndexedDB (idb)
- PWA + Capacitor for iOS

### After (Expo)
- **Expo SDK 52+** with Expo Router
- **React Native** (latest)
- **React Native StyleSheet** (no Tailwind)
- **expo-sqlite** (local storage)
- **Native iOS build** (no wrapper needed)
- **EAS Build** for CI/CD
- **EAS Update** for OTA updates

---

## Timeline Estimate (Expo Rewrite)

**Phase 1A** (Foundation): 3-4 days
- Expo setup, SQLite, design tokens, shared components

**Phase 1B** (Core screens): 10-12 days
- 8 screens from design handoff
- Message parser
- API integration

**Phase 1C** (Advanced): 5-7 days
- Charts (hand-rolled SVG → react-native-svg)
- Workout variants
- Haptics + notifications

**Phase 1D** (iOS build): 2-3 days
- EAS configuration
- TestFlight setup
- First build

**Total**: 20-26 days (4-5 weeks)

**Previous estimate**: 22-30 days (Next.js implementation)
**Delta**: Similar timeline, but better end result (native vs wrapped web)

---

## Known Issues (Open)
None (fresh start)

## Known Issues (Resolved)
None

---

## Decision Log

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
