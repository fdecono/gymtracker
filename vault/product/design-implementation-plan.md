---
title: Design Implementation Plan
type: implementation-plan
status: active
created: 2026-05-08
priority: high
---

# Design Implementation Plan — Claude Design Handoff

## Executive Summary

**Source**: Claude Design handoff located at `/ClaudeDesign/design_handoff_gymtracker/`

**Scope**: 8 high-fidelity screens with complete design system specification

**Timeline**: 4-6 weeks (22-30 days estimated)

**Current Status**: Foundation complete (Next.js + Tailwind + IndexedDB), design system tokens already implemented

**Critical Path**: Phase 1 (data model) → Phase 3 (active workout) → Phase 4 (session summary)

---

## Gap Analysis

### ✅ Already Implemented
- Design tokens in `globals.css` (100% match with design system)
- Next.js 14 App Router + Tailwind v4
- IndexedDB persistence (Dexie.js)
- Basic components: BottomNav, ExerciseCard, SetRow, RestTimer, PRCelebration
- Basic screens: Home, Plans, History, Workout, Settings, Progress

### ❌ Missing Critical Features
1. **Message parser** — Core feature for coach plan import
2. **Section-based data model** — Current schema is flat, design requires sections
3. **Active workout variants** — Only basic List exists, missing Focus & Ledger
4. **Session summary** — No post-workout completion flow
5. **Charts** — Progress screen has no visualization (weekly volume, e1RM)
6. **Today's plan logic** — No date-based recommendation
7. **PR detection** — Exists but needs e1RM calculation

---

## Phase Breakdown

### Phase 1: Foundation & Core Data Model (Week 1)
**Priority**: CRITICAL | **Time**: 3-4 days

#### 1.1 Update Workout Schema
**Problem**: Workouts are flat exercise lists; design uses sections (warmup/power/main/aux)

**Files to modify**:
- `frontend/lib/db.ts` — Schema migration
- `frontend/hooks/usePlans.ts` — Update queries
- `frontend/hooks/useWorkouts.ts` — Update queries

**New schema**:
```typescript
type Workout = {
  id: string;
  day: number;
  title: string;
  sourceText?: string;
  sections: Section[];  // NEW: Array of sections
  estMin: number;
  lastDone?: Date;
  timesDone: number;
};

type Section = {
  id: string;
  name: string;
  kind: 'warmup' | 'power' | 'main' | 'aux';
  rounds?: number;
  time?: number;
  notes?: string;
  exercises: Exercise[];
};
```

**Migration strategy**:
1. Add `sections` field to Workout table
2. Migrate existing workouts → single "Main" section
3. Update all queries to handle nested structure
4. Create rollback script

**Acceptance criteria**:
- [ ] Workouts store sections array
- [ ] Exercise includes `sectionKind` for emoji lookup
- [ ] Plans import preserves section boundaries
- [ ] Existing workouts migrate without data loss

**Risk**: HIGH (data migration required)

---

#### 1.2 Message Parser Implementation
**Problem**: No parser for coach WhatsApp messages (core differentiator)

**New file**: `frontend/lib/parser.ts`

**Parser logic** (from `tokens.jsx`):
- Detect title: `DÍA <n> — <title>`
- Detect sections: `entrada|potencia|principal|complementarios` with emojis
- Parse exercises: Lines starting with `•·-*`
- Extract metadata: `(N rondas / M min)`
- Parse targets: `→` or `:` separator for weight/reps

**Example input**:
```
DÍA 22 — Press Militar Max + Rings + Dips

🔥 Entrada en calor (10 min)
• Trineo → 4 idas
• Air Bike Sprint → 30 pedaleadas máximas

🏋️ Principal
• Press Militar → 10x3
• Ring Dips → 5x8-10
```

**Integration**:
- Add "Paste message" tab to `frontend/components/PlanImport.tsx`
- Show live preview of parsed structure
- Allow manual editing of parsed result

**Acceptance criteria**:
- [ ] Parses Spanish coach messages correctly
- [ ] Handles section headers with metadata
- [ ] Extracts exercise name + target from various formats
- [ ] Shows live preview with exercise count
- [ ] Handles malformed lines gracefully

**Risk**: MEDIUM

---

### Phase 2: Home & Preview Screens (Week 1-2)
**Priority**: HIGH | **Time**: 2-3 days

#### 2.1 Home Screen Redesign
**File**: `frontend/app/page.tsx`

**Design requirements**:
- 60px top padding (safe area)
- Date label + "Workouts" large title (34px/700/-0.6ls)
- **Today's plan card**: Gradient bg, 18px radius, "TODAY'S PLAN" eyebrow, Start + Preview buttons
- "Saved plans · N" section header with "+ Add" pill
- Workout cards with section emoji pills

**Today's plan logic**:
```typescript
// Pick first plan that matches:
// 1. isActive = true
// 2. Not completed today
// 3. Matches day rotation if plan has day metadata
```

**Acceptance criteria**:
- [ ] Date label shows current date ("Wednesday, May 7")
- [ ] Large title "Workouts" with correct typography
- [ ] Today's plan card with gradient + accent border
- [ ] Section emoji pills on workout cards
- [ ] "Last Xd ago" calculation
- [ ] "+ Add" → Upload modal

**Risk**: MEDIUM

---

#### 2.2 Workout Preview Screen
**New route**: `frontend/app/workouts/[id]/page.tsx`

**Features**:
- Back button ("← Workouts")
- Sectioned cards with exercise list
- Exercise row: name (left) + target (right, mono, tertiary)
- Floating "Start workout →" CTA with shadow

**Acceptance criteria**:
- [ ] Shows all sections with proper grouping
- [ ] Exercise targets in monospace font
- [ ] Section metadata (rounds/time) displays
- [ ] Floating CTA with accent shadow
- [ ] Back button returns to Home

**Risk**: LOW-MEDIUM

---

### Phase 3: Active Workout — List Variant (Week 2)
**Priority**: CRITICAL | **Time**: 3-4 days

#### 3.1 Active Header Component
**New file**: `frontend/components/ActiveHeader.tsx`

**Design spec**:
- Sticky header, 85% opacity bg, backdrop-blur
- Close button (32×32 pill)
- Center: Día N eyebrow + title
- Right: Timer pill (elapsed → rest countdown when active)
- 4px progress bar (done sets / total sets)

**State management**:
```typescript
- useActiveWorkout() // session state
- useTimer() // elapsed time
- useRestTimer() // countdown
```

**Acceptance criteria**:
- [ ] Sticky positioning with blur
- [ ] Timer switches to rest countdown after set
- [ ] Progress bar animates (250ms transition)
- [ ] Close shows confirmation dialog
- [ ] Safe-area padding for iOS

**Risk**: MEDIUM

---

#### 3.2 List View Exercise Cards
**File**: `frontend/components/ExerciseCard.tsx` (enhance)

**Design spec**:
- Section eyebrow + N/N counter
- Exercise name (17px/600)
- Set grid: `[# | weight | reps | ✓]` (24px / 1fr / 1fr / 40px)
- Border becomes accent when partially complete
- Completed sets dim to 0.55 opacity

**Acceptance criteria**:
- [ ] Grid layout matches spec
- [ ] Inputs editable when not completed
- [ ] Completed rows dim and lock
- [ ] Border transitions on partial completion
- [ ] Section eyebrow shows emoji + name

**Risk**: MEDIUM

---

#### 3.3 Floating Finish CTA
**New file**: `frontend/components/FloatingFinishCTA.tsx`

**States**:
- Incomplete: "Finish · X/Y sets" (glassy bg, blur)
- Complete: "Finish workout ✓" (solid accent, glow)
- Transition: 250ms

**Acceptance criteria**:
- [ ] Shows "X/Y sets" when incomplete
- [ ] Morphs to accent + glow when all done
- [ ] Taps → Session Summary
- [ ] Smooth 250ms transition
- [ ] Fixed with safe-area padding

**Risk**: LOW

---

### Phase 4: Session Summary & History Detail (Week 3)
**Priority**: HIGH | **Time**: 3 days

#### 4.1 Session Summary Screen
**New route**: `frontend/app/workouts/summary/page.tsx`

**Components**:
- Big check circle (56×56, accent.soft bg)
- "Workout complete" h1 + workout title
- 2×2 metric grid (Duration / Volume / Sets / PRs)
- PR callout card (if PRs > 0) with green trophy
- "Save & close" CTA

**Calculations**:
```typescript
Duration: finishedAt - startedAt
Volume: Σ(weight × reps) for completed sets
Sets: Count of completed sets
PRs: Compare vs personal records
```

**PR Detection**:
- Use existing `usePersonalRecords` hook
- Compare session max to historical max
- Calculate delta ("+2 kg from last session")

**Acceptance criteria**:
- [ ] Check circle animation on mount
- [ ] Metrics calculate correctly
- [ ] PR card shows if PRs detected
- [ ] "Save & close" → History
- [ ] Session persists to IndexedDB

**Risk**: MEDIUM

---

#### 4.2 Session Detail Screen
**New route**: `frontend/app/history/[id]/page.tsx`

**Features**:
- Back button ("← History")
- Date eyebrow + workout title
- 3-column metric strip
- PR callout (optional)
- Per-section cards with set chips (`1 · 30kg × 5`)

**Acceptance criteria**:
- [ ] Displays past workout data (read-only)
- [ ] Set chips in monospace
- [ ] Sections grouped correctly
- [ ] PR callout if applicable
- [ ] Back returns to History

**Risk**: LOW-MEDIUM

---

### Phase 5: Progress Charts (Week 3-4)
**Priority**: MEDIUM | **Time**: 4-5 days

#### 5.1 Weekly Volume Bar Chart
**New file**: `frontend/components/WeeklyVolumeChart.tsx`

**Design**:
- 8 bars (last 8 weeks)
- Last bar accent, others bg3
- Header: current week + green delta pill
- Hand-rolled SVG (no charting library)

**Data**:
```typescript
// Group workouts by week (Sun-Sat)
// Sum Σ(weight × reps) per week
// Calculate delta from previous
```

**Acceptance criteria**:
- [ ] 8 bars with correct heights
- [ ] Last bar uses accent color
- [ ] Header shows total + delta
- [ ] Responsive to container width
- [ ] Animates on mount

**Risk**: MEDIUM-HIGH

---

#### 5.2 e1RM Line Chart
**New file**: `frontend/components/E1RMChart.tsx`

**Design**:
- Line chart for selected exercise
- Accent gradient fill below line
- Accent stroke (2px), dots (last 4px, others 2px)
- Header: current e1RM + 3-month delta

**e1RM formula**: `weight × (1 + reps / 30)` (Epley)

**Acceptance criteria**:
- [ ] Line chart with gradient fill
- [ ] Last dot larger (4px vs 2px)
- [ ] Header shows current + delta
- [ ] Exercise selector dropdown
- [ ] Smooth SVG path rendering

**Risk**: MEDIUM-HIGH

---

#### 5.3 Recent PRs List
**New file**: `frontend/components/RecentPRsList.tsx`

**Data**: Query `personalRecords`, sort by date DESC, limit 10

**Acceptance criteria**:
- [ ] Shows 10 most recent PRs
- [ ] Displays exercise + value
- [ ] Shows delta in green
- [ ] Tapping → Session Detail

**Risk**: LOW

---

### Phase 6: Active Workout Variants (Week 4-5)
**Priority**: LOW (Feature Flags) | **Time**: 5-6 days

#### 6.1 Focus Variant
**New file**: `frontend/components/ActiveFocusView.tsx`

**Design**:
- One exercise at a time
- Nav dots indicator (current = 18px accent, others 6px gray)
- Big exercise name (28/700)
- BigField boxes with ±step buttons
- 56px "Complete set" CTA with glow

**Features**:
- Swipe left/right to change exercises
- Steppers: weight +2.5kg, reps +1

**Acceptance criteria**:
- [ ] Shows one exercise at a time
- [ ] BigField steppers work
- [ ] Set history with radio dots
- [ ] Swipe gestures functional

**Risk**: HIGH

---

#### 6.2 Ledger Variant
**New file**: `frontend/components/ActiveLedgerView.tsx`

**Design**:
- Compact, dense layout
- Dark header bar (bg2)
- 5-column grid of set chips
- Done state: accent.soft bg + accent border

**Acceptance criteria**:
- [ ] 5-column chip grid
- [ ] Chips show weight prominently
- [ ] Tapping opens edit modal
- [ ] Highest information density

**Risk**: MEDIUM

---

#### 6.3 Variant Switcher
**Location**: Settings screen

**UI**: Segmented control (List / Focus / Ledger)

**Storage**: localStorage preference

**Risk**: LOW

---

### Phase 7: Polish & Edge Cases (Week 5-6)
**Priority**: MEDIUM | **Time**: 2-3 days

#### 7.1 Animations
- Route transitions: 280ms fadeUp
- Respect `prefers-reduced-motion`
- 60fps (no jank)

#### 7.2 Rest Timer Integration
- Auto-start 90s after set complete
- Header pill switches to countdown
- Skip/+15s controls
- Optional haptic feedback

#### 7.3 Offline Indicator
- Toast on offline/online
- Sync status badge
- Auto-retry on reconnect

#### 7.4 Error Boundaries
- Page-level boundaries
- Fallback UI
- Error logging

---

## Component Inventory

### Primitives Needed

1. **Button** — Primary, Secondary, Ghost (sizes: sm, md, lg)
2. **Card** — Standard, Elevated, Interactive
3. **Input** — Text, Number (weight/reps), Textarea
4. **Pill/Badge** — Status, Count, Section pills with emoji
5. **SetCheck** — Checkbox for set completion (40-48px)
6. **Stepper** — +/− buttons for weight/reps
7. **BigField** — Large number display (38px) for Focus variant
8. **MetricCard** — 2×2 grid for Summary/Progress
9. **SectionHeader** — Emoji + name + metadata
10. **FloatingCTA** — Fixed bottom, glassy/solid variants

---

## Technical Challenges & Solutions

### Challenge 1: Section-Based Data Model Migration
**Problem**: Current schema is flat, design requires sections

**Solution**:
- Add `sections` array to Workout type
- Migrate existing data with default "Main" section
- Ensure backward compatibility

**Mitigation**: Export backup before migration, test with sample data

---

### Challenge 2: Message Parser Edge Cases
**Problem**: Coach messages vary (Spanish/English, formatting)

**Solution**:
- Strict regex for 80% of cases
- Manual edit fallback
- Log unparseable messages
- Provide sample messages in UI

**Mitigation**: Clear error messages, "Edit manually" button

---

### Challenge 3: Chart Performance
**Problem**: SVG rendering could lag on old devices

**Solution**:
- `useMemo` for data aggregation
- Limit data points (8 weeks, 12 points max)
- Debounce re-renders
- Lazy load charts (IntersectionObserver)

**Mitigation**: Test on Moto G4, add loading skeleton

---

### Challenge 4: Offline State Management
**Problem**: Active workout must survive app restart

**Solution**:
- Persist draft to localStorage every 5s
- Resume prompt on mount
- Clear draft only after save
- Sync opportunistically

**Mitigation**: Auto-save every 5s, warn on close

---

### Challenge 5: e1RM Calculation Accuracy
**Problem**: Multiple formulas exist (Epley, Brzycki, etc.)

**Solution**:
- Use Epley as default
- Show formula in UI ("e1RM (Epley)")
- Compare to Strong app

**Mitigation**: Add disclaimer, allow manual override

---

## Testing Strategy

### Phase 1-2: Data & Core Screens
- Unit tests for parser (Jest)
- Integration tests for schema migration
- Visual regression for Home/Preview (Playwright)

### Phase 3-4: Active Workout & Summary
- E2E: Start → log sets → finish → check summary
- Test rest timer auto-start
- Test PR detection with known data
- Test offline persistence (kill tab mid-workout)

### Phase 5: Charts
- Snapshot tests for SVG output
- Test data aggregation
- Test edge cases (0, 1, 100 workouts)

### Phase 6-7: Variants & Polish
- Test variant switching
- Test with `prefers-reduced-motion`
- Test offline indicator
- Cross-browser (Safari iOS, Chrome Android)

---

## Acceptance Criteria (Overall)

### Pixel-Perfect Fidelity
- [ ] All spacing matches 8px grid
- [ ] Typography scales match spec
- [ ] Colors match design tokens
- [ ] Border radius matches (sm:8, md:12, lg:16, xl:20)
- [ ] Touch targets ≥48dp in-workout, ≥44pt elsewhere

### Functional Completeness
- [ ] All 8 screens implemented
- [ ] Message parser handles sample data
- [ ] Active workout saves correctly
- [ ] PR detection works
- [ ] Charts render with real data
- [ ] Offline mode works

### Performance
- [ ] Page load <2s on 3G
- [ ] Animations at 60fps
- [ ] No jank during scroll
- [ ] IndexedDB operations <100ms

### Accessibility
- [ ] WCAG AA contrast (4.5:1 minimum)
- [ ] Focus indicators visible
- [ ] Screen reader labels on interactive elements
- [ ] Keyboard navigation works

---

## Timeline Estimate

| Phase | Description | Days |
|-------|-------------|------|
| Phase 1 | Data model + Parser | 3-4 |
| Phase 2 | Home + Preview | 2-3 |
| Phase 3 | Active List variant | 3-4 |
| Phase 4 | Summary + History detail | 3 |
| Phase 5 | Charts | 4-5 |
| Phase 6 | Focus/Ledger variants | 5-6 |
| Phase 7 | Polish | 2-3 |
| **TOTAL** | **Full implementation** | **22-30** |

**Calendar**: 4-6 weeks

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Schema migration breaks data | MEDIUM | HIGH | Backup, rollback script |
| Parser fails edge cases | HIGH | MEDIUM | Manual fallback, clear errors |
| Chart performance poor | LOW | MEDIUM | Debounce, limit data, lazy load |
| Active state lost | LOW | HIGH | Auto-save every 5s, draft recovery |
| Design misunderstood | LOW | LOW | Reference prototype HTML |

---

## Critical Files Priority

### Touch First (Blocks Everything)
1. `frontend/lib/db.ts` — Schema migration
2. `frontend/lib/parser.ts` — Message parser (new)
3. `frontend/app/page.tsx` — Home redesign
4. `frontend/components/ActiveHeader.tsx` — Shared by all variants (new)
5. `frontend/app/workouts/[id]/active/page.tsx` — Core user flow

---

## References

- Design handoff: `/ClaudeDesign/design_handoff_gymtracker/README.md`
- Design system: `/ClaudeDesign/design_handoff_gymtracker/design-system.md`
- Prototype: `/ClaudeDesign/design_handoff_gymtracker/GymTracker.html`
- Parser logic: `/ClaudeDesign/design_handoff_gymtracker/tokens.jsx`

---

**Next Steps**: Implement Phase 1 (data model + parser) to unblock all subsequent work.
