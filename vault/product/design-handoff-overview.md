---
title: Design Handoff Overview
type: feature-overview
status: active
created: 2026-05-08
source: Claude Design
---

# Design Handoff Overview

## Source

**Location**: `/ClaudeDesign/design_handoff_gymtracker/`

**Created by**: Claude Design (design prototyping tool)

**Format**: High-fidelity HTML/React prototype + comprehensive design system documentation

---

## What's Included

### 1. Design Prototype
**File**: `GymTracker.html`

A fully interactive prototype showing:
- **Top phone**: Clickable end-to-end flow through all screens
- **Middle row**: 3 variants of active workout screen (List, Focus, Ledger)
- **Bottom row**: Upload and Progress screens in isolation

**Purpose**: Visual reference for pixel-perfect implementation

**Note**: This is presentation code, NOT production code. Recreate using our Next.js stack.

---

### 2. Design System Documentation
**File**: `design-system.md`

Complete specification including:
- **Color system**: Dark mode palette, elevation levels, text hierarchy
- **Typography**: Type scale, font stack, weights, line heights
- **Spacing**: 8px grid system, layout rules
- **Components**: Buttons, inputs, cards, badges, set controls
- **Motion**: Animation timing, easing functions, reduced motion support
- **Accessibility**: WCAG compliance, touch targets, keyboard nav

**Tailwind config**: Pre-defined tokens ready to copy into `tailwind.config.js`

---

### 3. Implementation Guide
**File**: `README.md` (255 lines)

Comprehensive handoff documentation:
- **8 screen specifications** with pixel-perfect layout details
- **Interaction behaviors** (set completion, rest timer, animations)
- **State management** recommendations (Zustand store shape)
- **Design tokens** (colors, spacing, radius, typography)
- **Implementation order** suggestion (9 phases)

---

### 4. Source Code Reference
**Files**: `*.jsx` (app.jsx, screens.jsx, active.jsx, tokens.jsx, etc.)

React components showing:
- **Design tokens as JS objects** (`GT_TOKENS`)
- **Sample data** (`GT_SAMPLE_WORKOUTS`)
- **Message parser logic** (`parseCoachMessage` function)
- **Icon mappings** (Lucide equivalents)

**Note**: Reference implementation, not to be copied directly. Port logic to our codebase.

---

## 8 Screens Covered

### 1. Home / Workouts (Index)
**Route**: `/`

**Purpose**: Choose a workout to preview or start

**Key features**:
- Today's plan card (gradient accent bg, pinned at top)
- Saved plans list with section pills
- "Last Xd ago" metadata
- Quick "Start" vs "Preview" actions

---

### 2. Upload
**Route**: `/workouts/new`

**Purpose**: Import coach's WhatsApp message

**Key features**:
- **Paste mode**: Textarea → auto-parse → live preview
- **Manual mode**: Title input + exercise cards with steppers
- Parser detects sections, emojis, targets

**Critical**: This is the core differentiator vs competitors

---

### 3. Workout Preview
**Route**: `/workouts/[id]`

**Purpose**: Review plan before starting

**Key features**:
- Sectioned layout (cards per section)
- Exercise list with targets (right-aligned, mono)
- Section metadata (rounds, time)
- Floating "Start workout →" CTA

---

### 4. Active Workout
**Route**: `/workouts/[id]/active`

**Purpose**: Live set-by-set logging during workout

**3 Variants** (user selectable):

#### Variant A: List (Default)
- Vertical stack of all exercises
- Grid per set: `[# | weight | reps | ✓]`
- Best for overview of full workout

#### Variant B: Focus
- One exercise at a time
- Large number fields with +/− steppers
- Nav dots for position
- Best for single-exercise concentration

#### Variant C: Ledger
- Compact grid of set chips
- 5-column layout
- Highest information density
- Best for quick logging

**Shared components**:
- **ActiveHeader**: Timer, progress bar, close button
- **FloatingFinishCTA**: Morphs from gray → accent when all done
- **Rest timer**: Auto-starts 90s countdown after set

---

### 5. Session Summary
**Route**: `/workouts/summary`

**Purpose**: Post-workout stats and PR celebration

**Key features**:
- Big check circle animation
- 2×2 metric grid (Duration, Volume, Sets, PRs)
- PR callout card (green trophy, delta from last)
- "Save & close" CTA

**Calculations**:
- Volume = Σ(weight × reps)
- PRs = Compare max vs historical max

---

### 6. History (Index)
**Route**: `/history`

**Purpose**: Timeline of past sessions

**Key features**:
- "This week" summary card (3 metrics)
- Session rows with date glyph
- PR badge if applicable
- Tappable → Session Detail

---

### 7. Session Detail
**Route**: `/history/[id]`

**Purpose**: Read-only view of completed workout

**Key features**:
- Date eyebrow + workout title
- 3-column metric strip
- PR callout (if session had PRs)
- Per-section cards with set chips (`1 · 30kg × 5`)

---

### 8. Progress
**Route**: `/progress`

**Purpose**: Long-term trend visualization

**Key features**:
- **Weekly volume bar chart** (8 bars, last in accent)
- **e1RM line chart** (gradient fill, selected exercise)
- **Recent PRs list** (10 most recent, green deltas)

**Charts**: Hand-rolled SVG (no library), responsive, animated

---

## Design Principles (from Design System)

### Core UX Tenets
1. **Speed over features**: 1-3 taps max per set
2. **Offline-first**: Gym wifi unreliable
3. **One-handed operation**: Bottom 60% of screen
4. **Dark mode only**: Battery + eye strain
5. **Smart defaults**: Auto-populate previous values

### Technical Constraints
- **Mobile-first**: 375-428px primary breakpoint
- **Touch targets**: 48dp in-workout, 44pt general
- **No shadows**: Use elevation (background color)
- **Reduced motion**: Respect `prefers-reduced-motion`

---

## Key Technologies (Recommended)

From design handoff, recommended stack:
- **Next.js**: App Router for routing
- **React**: Component framework
- **Tailwind CSS**: Styling (config pre-defined)
- **shadcn/ui**: Component primitives (customized)
- **IndexedDB**: Offline persistence (Dexie)
- **Lucide**: Icon library (outline style, 24px, 2px stroke)

**Status**: ✅ Already using Next.js + Tailwind + IndexedDB

---

## Design Tokens

All defined in `design-system.md`, also mirrored in `tokens.jsx`

### Key Colors
```
bg.0  #121212    bg.1  #1E1E1E    bg.2  #232323    bg.3  #2C2C2E
text  #FFFFFF / #E0E0E0 / #A1A1A6 / #6C6C70
accent.purple  #A78BFA   hover #B99DFB   pressed #9570F9
success #30D158   warning #FF9F0A   error #FF453A
```

### Spacing (8px Grid)
```
4 8 12 16 24 32 40 48
```

### Radius
```
sm:8 md:12 lg:16 xl:20 pill:9999
```

### Typography
```
font  -apple-system, "SF Pro Display", "SF Pro Text", system-ui, ...
mono  ui-monospace, "SF Mono", Menlo, ...
```

**Status**: ✅ Already implemented in `frontend/app/globals.css`

---

## Message Parser Logic

**Critical feature**: Import coach's WhatsApp messages

**Parser rules** (from `tokens.jsx`):

1. **Title line**: `DÍA <n> — <title>`
2. **Section headers**: Contains `entrada|potencia|principal|complementarios|warmup|main|aux`
3. **Section metadata**: `(N rondas / M min)` in header
4. **Exercise lines**: Start with `•·-*`
5. **Targets**: Separated by `→` or `:`
   - `10x3` → 10 sets of 3 reps
   - `3x8-10` → 3 sets of 8-10 reps
   - `→ 20` → 20 reps (defaults to 3 sets)
   - `@ 50kg` → target weight

**Example**:
```
DÍA 22 — Press Militar Max + Rings + Dips

🔥 Entrada en calor (10 min)
• Trineo → 4 idas
• Air Bike Sprint → 30 pedaleadas máximas

🏋️ Principal
• Press Militar → 10x3
• Ring Dips → 5x8-10 @ 50kg
```

**Output**:
```json
{
  "day": 22,
  "title": "Press Militar Max + Rings + Dips",
  "sections": [
    {
      "name": "Entrada en calor",
      "kind": "warmup",
      "time": 10,
      "exercises": [
        { "name": "Trineo", "target": "4 idas" },
        { "name": "Air Bike Sprint", "target": "30 pedaleadas máximas" }
      ]
    },
    {
      "name": "Principal",
      "kind": "main",
      "exercises": [
        { "name": "Press Militar", "sets": 10, "reps": "3" },
        { "name": "Ring Dips", "sets": 5, "reps": "8-10", "weight": 50 }
      ]
    }
  ]
}
```

**Complexity**: MEDIUM (regex-heavy, edge cases)

**Fallback**: Manual edit mode if parsing fails

---

## State Management

Recommended Zustand store shape (from `README.md`):

```typescript
type Store = {
  workouts: Workout[];
  sessions: Session[];
  activeSession?: Session;

  parseAndAdd(rawText: string): void;
  startSession(workoutId): void;
  toggleSet(exIdx, setIdx): void;
  updateSet(exIdx, setIdx, patch): void;
  finishSession(): { duration, volume, sets, prs };
};
```

**Persistence**:
- `workouts` + `sessions` → IndexedDB (Dexie)
- `activeSession` draft → localStorage (fastest recovery)

**Status**: ✅ Already using Dexie.js, needs schema update for sections

---

## Fidelity Level

**High-fidelity**: Pixel-perfect implementation required

All design specs are final:
- ✅ Colors, typography, spacing, radii are exact
- ✅ Motion timings specified (250ms transitions, 280ms route changes)
- ✅ Touch targets measured (48dp in-workout, 44pt general)
- ✅ Contrast ratios verified (WCAG AA/AAA)

**Not included in handoff** (presentation scaffolding):
- ❌ Canvas layout (Figma-style artboard)
- ❌ Device frame chrome (iPhone mockup)
- ❌ Tweaks panel (design tool controls)

**Implement**: The screens themselves, not the scaffolding

---

## Assets

### Icons
**Source**: [Lucide](https://lucide.dev)

**Style**: Outline, 24px, 2px stroke

**Mapped icons** (from `tokens.jsx`):
- `Plus`, `Check`, `ChevronRight`, `ChevronLeft`, `X`
- `Flame`, `Zap`, `Dumbbell`
- `Home`, `History`, `TrendingUp`
- `Pencil`, `Upload`, `Pause`, `Play`, `Trophy`

**Section emojis**: 🔥 ⚡ 🏋️ ➕ (keep as Unicode, not icons)

**Status**: ✅ Lucide already installed

---

## Testing Requirements

From design handoff:

### Visual Regression
- Compare screenshots vs prototype
- Test on 375px (iPhone SE), 428px (iPhone Pro Max)

### Interaction Testing
- Set complete → rest timer starts
- All sets done → CTA morphs to accent
- Offline → toast notification

### Performance
- Page load <2s on 3G
- Animations 60fps
- IndexedDB <100ms

### Accessibility
- WCAG AA (4.5:1 contrast minimum)
- Focus rings visible
- Screen reader labels
- Keyboard navigation

---

## Implementation Priority

### Phase 1 (Week 1): CRITICAL
- Data model migration (flat → sections)
- Message parser implementation

### Phase 2 (Week 1-2): HIGH
- Home screen redesign
- Workout preview screen

### Phase 3 (Week 2): CRITICAL
- Active workout List variant
- Active header + rest timer
- Floating finish CTA

### Phase 4 (Week 3): HIGH
- Session summary screen
- History detail screen

### Phase 5 (Week 3-4): MEDIUM
- Progress charts (volume, e1RM, PRs)

### Phase 6 (Week 4-5): LOW
- Active workout variants (Focus, Ledger)

### Phase 7 (Week 5-6): MEDIUM
- Polish (animations, offline, error handling)

**Total**: 4-6 weeks

---

## Next Actions

1. **Read implementation plan**: `vault/product/design-implementation-plan.md`
2. **Review prototype**: Open `ClaudeDesign/design_handoff_gymtracker/GymTracker.html` in browser
3. **Start Phase 1**: Update schema + implement parser
4. **Reference continuously**: Keep `design-system.md` open during implementation

---

## Files Quick Reference

| File | Purpose |
|------|---------|
| `GymTracker.html` | Visual prototype (open in browser) |
| `design-system.md` | Complete design tokens + component specs |
| `README.md` | Implementation guide (255 lines) |
| `tokens.jsx` | Design tokens as JS + sample data + parser |
| `screens.jsx` | Screen component implementations (reference) |
| `active.jsx` | Active workout variants (reference) |
| `app.jsx` | App shell + routing (reference) |

**Scaffolding** (ignore):
- `ios-frame.jsx`, `design-canvas.jsx`, `tweaks-panel.jsx`

---

**Status**: Documentation complete, ready for implementation.
