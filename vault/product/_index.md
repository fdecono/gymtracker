---
title: Product Overview
type: index
category: product
last-updated: 2026-05-07
---

# Product Overview

## Vision
GymTracker is a mobile-first workout tracking app built for solo gymrats who follow coach-provided workout plans. Our mission is to eliminate the friction between receiving plans via WhatsApp/messaging apps and logging workouts, making plan digitization effortless and compliance tracking transparent.

## Current Phase
**Phase 0 — MVP**: Plan management + workout logging + history

**Goal**: Validate product-market fit for coach plan import use case

**Success Metrics**:
- 40%+ retention at 30 days (beat 27.2% industry average)
- 60%+ of signups complete first plan import
- Time to first logged workout <10 minutes

## Competitive Positioning

### Market Gap
**Identified Gap**: Coach-provided plan import (no mainstream app offers this)

**Differentiation**:
1. **Coach Plan Import**: Seamless digitization of externally-provided plans
2. **Bulk Import**: Support for 25-40+ existing plans with flexible formatting
3. **Free/Low-Cost**: Combat subscription fatigue; athletes already pay coaches
4. **Coach Visibility**: Lightweight compliance tracking without expensive platforms
5. **WhatsApp-First**: Bridge from messaging app delivery to tracking

**Positioning Statement**:
> "GymTracker is the workout tracker built for athletes following coach-provided plans. Digitize plans in seconds, log workouts effortlessly, and share progress with your coach—all for free."

### Competitors
- **Strong**: Speed/simplicity for self-directed lifters ($4.99/month)
- **Hevy**: Social features and community ($23.99/year)
- **Fitbod**: AI workout generation ($12.99/month)
- **Coaching Platforms**: TrueCoach, Trainerize, Hevy Coach ($20-50/month)

## Feature Table

| Feature | Phase | Status | Spec | Priority |
|---------|-------|--------|------|----------|
| Plan Import (CSV/Sheets/Text) | 0 | **done** | Component: `PlanImport.tsx` | critical |
| Workout Logging | 0 | **done** | `docs/features/workout-logging/` | critical |
| Workout History (List + Calendar) | 0 | **done** | Components: `WorkoutCalendar.tsx`, `history/page.tsx` | critical |
| Rest Timer | 0 | **done** | Component: `RestTimer.tsx` | critical |
| PR Tracking (Auto-detect + Celebrate) | 0 | **done** | Components: `PRCelebration.tsx`, Hook: `usePersonalRecords.ts` | high |
| Offline Sync Queue | 0 | **done** | Components: `SyncIndicator.tsx`, Hook: `useSyncQueue.ts` | critical |
| Exercise Progression Charts | 1 | not-started | — | high |
| Workout Frequency Heatmap | 1 | not-started | — | high |
| Volume Tracking | 1 | not-started | — | medium |
| Body Composition | 1 | not-started | — | medium |

### Future Features
- Bulk Import (25-40+ plans) - text parsing, OCR, AI-assisted
- Wearable Integration (Apple Watch, heart rate)
- Social Features (workout sharing, comparisons)
- Nutrition Tracking integration
- AI Suggestions (auto-adjust weights, recovery)

## MVP User Flows
1. **Onboarding**: Sign up → Import plan (CSV/Sheets/paste) → Ready to use
2. **Prepare for gym**: Open app → Select workout plan → View exercises
3. **During workout**: Log each set (1-3 taps) → Auto rest timer → Complete session
4. **Review progress**: View history → Calendar view → See PRs

## Special Requirements
- **Offline-first** (PWA) — must work in gym with poor connectivity
- **Fast logging** — 1-3 taps per set maximum
- **Auto rest timer** with background notifications
- **Bulk import** of 25-40 existing plans (flexible formatting)
- **Dark mode only** with purple accents

## Open Questions

### Product
1. **Free tier limits**: 5 active plans vs unlimited plans but 30-day history?
2. **Coach tier pricing**: $10 or $15/month? Bundle with athlete premium?
3. **Bulk import priority**: MVP or post-MVP? (Research shows poorly served, but complex feature)
4. **Wearable integration timeline**: Phase 1 or Phase 2?

### UX
1. **Onboarding flow**: Immediate plan import or guided tour first?
2. **Empty states**: Create sample plan or prompt user to import?
3. **Superset UI**: Vertical line + lettering or horizontal grouping?
4. **Plate calculator**: Inline during weight input or separate tool?

## Reference Documents
- Deep dive: [[../docs/foundation/PROJECT.md]]
- Competitors: [[../docs/foundation/competitors.md]]
- Market validation: [[../business/_index]]
