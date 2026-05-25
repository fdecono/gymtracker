# Handoff: GymTracker

## Overview

GymTracker is a mobile-first PWA for logging strength training. The user uploads workout plans received from a coach (typically via WhatsApp) and tracks live sets/reps/weight during each session. Past sessions are stored and surfaced as charts (e1RM trend, weekly volume, PR list).

The design covers the full primary flow:

1. **Workouts index** (Home) — list of all uploaded plans, today's plan pinned at top
2. **Upload** — paste a coach's raw message and have it parsed into structured sections/exercises (also a manual edit tab)
3. **Workout preview** — sectioned breakdown of an upcoming session before starting
4. **Active workout** — live set-by-set logging, rest timer, progress bar (3 layout variants)
5. **Session summary** — duration / volume / sets / PR detection at the end
6. **History index** — list of every completed session, tappable
7. **Session detail** — full set-by-set record of a past session
8. **Progress** — weekly volume bars + e1RM line chart + recent-PR list

---

## About the Design Files

The files bundled here (`*.jsx`, `GymTracker.html`) are **design references built in HTML/React** — prototypes showing the intended look and behavior, not production code to ship. The task is to **recreate these designs in the target codebase**, using its existing component library, routing, state-management and styling patterns.

If no codebase exists yet, the user has indicated this is a PWA. Recommended stack: **Next.js (App Router) + React + Tailwind CSS + shadcn/ui**, with local persistence via IndexedDB (Dexie) for offline-first behavior. The design system doc at `design-system.md` already provides a Tailwind config — use it.

The prototype is one HTML page laid out on a Figma-style canvas. Inside it:
- The top phone is a fully clickable end-to-end flow.
- The middle row shows three variants of the active-workout screen.
- The bottom row shows Upload + Progress in isolation.

The dev does **not** need to recreate the canvas, the device frame chrome, or the tweaks panel — those are presentation scaffolding. Implement the screens themselves.

---

## Fidelity

**High-fidelity.** Colors, typography, spacing, radii, and motion are all final and pulled from `design-system.md` (also bundled). Recreate pixel-perfectly using the project's existing primitives.

---

## Tech Constraints (from the design system)

- **Dark mode only**
- **Mobile-first**, primary breakpoint 375–428px
- **Offline-first** — gym wifi is unreliable; persist state locally and sync opportunistically
- **One-handed operation** — keep critical taps in the bottom 60% of the screen
- **48dp minimum** touch targets for in-workout controls; 44pt elsewhere
- **No drop shadows** for elevation — use the bg-elevation scale instead

---

## Screens

### 1. Home / Workouts (index of plans)

**Purpose**: choose a workout to preview / start. The single source of truth for "what plans are available".

**Layout**, top → bottom:
- 60px top padding (status bar safe area)
- **Date label** (`13px / #A1A1A6`) + **"Workouts" large title** (`34px / 700 / -0.6 letter-spacing / #FFFFFF`)
- **Today's plan card** — 18px-radius card with a soft accent gradient background (`linear-gradient(135deg, accent.soft, #1E1E1E)`) and `1px solid accent.primary*0.4` border. Contains: tiny accent eyebrow ("TODAY'S PLAN"), workout title (20/600), and a row with a primary "Start workout" CTA (flex: 1) + a "Preview" outline button.
- **"Saved plans · N" section header row** with a pill "+ Add" button on the right (opens Upload).
- **Workout cards** (`gap: 12px`):
  - 16px-radius, `#1E1E1E` bg, `1px solid #3D3D3F` border, 14×16 padding
  - Eyebrow line: `Día N` in accent + dot + "Last Xd ago" in `#6C6C70`
  - Title `17/600/-0.3` `#FFFFFF`
  - Meta row `12/A1A1A6`: `N exercises · N sets · ~Xmin`
  - Section pill chips at the bottom (`🔥 Entrada`, `⚡ Potencia`, `🏋️ Principal`, `➕ Complementarios`) — `#2C2C2E` bg, 999 radius, 11px text

**Sample data** (used in mock): three workouts — `Día 22 — Press Militar Max + Rings + Dips`, `Día 19 — Sentadilla Heavy + Pull`, `Día 16 — Bench + Row + Carry`. See `tokens.jsx → GT_SAMPLE_WORKOUTS`.

### 2. Upload

**Purpose**: turn a raw WhatsApp message into a structured workout. Two modes via a segmented control: **Paste message** (default) and **Manual**.

- **Paste mode**: `<textarea>` with mono font (`13px / line-height 1.55`), `#1E1E1E` bg, 14-radius. Below it, a live "Parsed preview" card shows the parser output (sections + exercises + targets). The parser regex is in `tokens.jsx → parseCoachMessage` — port the logic. It detects:
  - Title line: `DÍA <n> — <title>`
  - Section headers containing `entrada|potencia|principal|complementarios|warmup|main|aux` (with optional `(N rondas / M min)` metadata)
  - Exercise lines starting with `•·-*`, with `→` or `:` separating name from target
- **Manual mode**: title input + exercise cards (each with name, sets, reps, weight steppers) + dashed "Add exercise" button.
- **Top bar**: Cancel (left) · "New workout" (center) · Save (right), all at 16px in accent for actions.

### 3. Workout detail / preview

**Purpose**: show what's coming before starting. Sectioned layout with each section as a 16-radius card listing exercise name (left) + target (`right, mono, #A1A1A6`). Section header has emoji + name + optional rounds/time meta. Floating "Start workout →" CTA pinned 28px from bottom, full-width, accent fill, accent shadow `0 12px 30px accent.primary*0.27`.

### 4. Active workout — three variants

All variants share **`<ActiveHeader>`**:
- Sticky at top, 85% opaque `#121212` with backdrop-blur
- Close button (left, 32×32 pill on `#232323`)
- Center: `Día N` eyebrow + workout title (truncated)
- Right: timer pill — shows elapsed time normally; switches to **rest countdown** (accent fill) when the user just completed a set. Default rest = 90s.
- Below: 4px progress bar showing `done sets / total sets`

Bottom: **Floating finish CTA**. While in progress: glassy `rgba(28,28,30,0.85)` + blur, `Finish · X/Y sets`. When all sets done: morphs to solid accent + glow + `Finish workout ✓`. Transitions 250ms.

#### Variant A — List (canonical, default)
- Vertical stack of exercise cards
- Each card: section eyebrow + N/N counter, exercise name, then a per-set grid: `[# | weight input | reps input | ✓ checkbox]` — 24px / 1fr / 1fr / 40px columns, 8px gap, separated by `0.5px #38383A` rules
- Inputs are small editable cells; checked sets dim the row (opacity 0.55) and turn the cell read-only
- Card border becomes accent (`accent.primary*0.53`) when partially complete

#### Variant B — Focus (one exercise at a time)
- Section pill (top-left) + nav-dots indicator (top-right; current dot = 18px wide accent, others 6px gray)
- Big exercise name (`28/700`) + Target line
- "Set N of M" caption
- Two **BigField** boxes side-by-side for Weight + Reps: 38px tabular numerals, with `−step` / `+step` pill buttons below (step=2.5 for weight, 1 for reps)
- Set-row summary list (radio dot + Set N + `weight kg × reps` mono)
- 56-tall accent **"Complete set"** CTA with check icon and glow shadow
- Below: Previous / Next exercise buttons

#### Variant C — Ledger (compact)
- Each exercise becomes a 12-radius card with a darker `#232323` header bar (emoji + name + N/N)
- Body is a 5-column grid of "set chips" — each chip is a tappable button with `Set N` label, big tabular weight, `× reps` line below. Done state = accent.soft bg + accent border
- Highest information density of the three

### 5. Session summary

- Big check circle (56×56, accent.soft bg, accent fg, top-left)
- "Workout complete" h1 (28/700) + workout title subtitle
- 2×2 grid of metric cards: Duration / Volume / Sets / PRs. PR card highlights with the accent gradient when count > 0.
- If PRs > 0: a "New PR" callout card with green trophy icon + "Press Militar — 52 kg · +2 kg from last session"
- Full-width accent "Save & close" CTA at the bottom

### 6. History (index of past sessions)

- "History" big title + count
- "This week" summary card (3 metrics: sessions / time / PRs)
- Vertical list of session rows. Each row:
  - Left: date glyph (Mon/DD stacked, 40px wide)
  - Middle: workout title + meta `N min · X,XXX kg`
  - Right: green PR pill if any, then a chevron
  - Tappable → SessionDetail

### 7. Session detail

- Back pill ("← History") at the top
- Date eyebrow + workout title
- 3-column metric strip: Duration / Volume / PRs
- Optional New-PR callout
- Per section: card with `🔥 ENTRADA` style header → for each exercise, name + a wrap of small mono set-chips like `1 · 30kg × 5`

### 8. Progress

- "Progress" title + "Last 8 weeks" eyebrow
- **Weekly volume card** — bar chart, 8 bars, last bar in accent, others `#2C2C2E`. Header shows current week total + green delta pill
- **e1RM line chart** for Press Militar — accent gradient fill below the line, accent stroke (2px), accent dots; last dot 4px, others 2px. Header shows current e1RM + delta over 3 months.
- **Recent PRs list** — exercise name (left) + value × reps (right, mono) + green delta below right.

---

## Interactions & Behavior

- **Set complete** → toggle `done` flag, dim row (250ms opacity), kick off the 90s rest timer in the header. Header pill switches from elapsed-time mode to countdown mode (accent fill).
- **Finish CTA morph** — from glassy gray ("Finish · 14/22 sets") to solid accent ("Finish workout ✓") with glow when all sets are done. 250ms transition.
- **Detail → Active**: replace navigation (no back to detail; close exits to detail).
- **Active → Summary**: stat computation: volume = Σ(weight × reps) over completed sets; PR if Press Militar weight ≥ 50.
- **History → SessionDetail**: read-only; no edit affordance.
- **Tabs**: bottom nav with Workouts / History / Progress. Hidden during active workout.
- **Animations**: 280ms `gt-fade` (translateY 8 → 0 + opacity) on route changes. Respect `prefers-reduced-motion` (see design-system.md §Motion).

---

## State Management

Recommended store shape (Zustand or similar):

```ts
type Workout = { id, day, title, sourceText?, sections: Section[], estMin, lastDone?, timesDone };
type Section  = { id, name, kind: 'warmup'|'power'|'main'|'aux', rounds?, time?, notes?, exercises: Exercise[] };
type Exercise = { id, name, target, sets, reps, weight, ramping?, bw? };

type Session = {
  id, workoutId, startedAt, finishedAt?,
  exercises: { exerciseId, setRows: { weight, reps, done }[] }[],
};

type Store = {
  workouts: Workout[];
  sessions: Session[];           // history
  activeSession?: Session;
  parseAndAdd(rawText: string): void;       // see parseCoachMessage in tokens.jsx
  startSession(workoutId): void;
  toggleSet(exIdx, setIdx): void;
  updateSet(exIdx, setIdx, patch): void;
  finishSession(): { duration, volume, sets, prs };
};
```

**Persistence**: IndexedDB via Dexie. Both `workouts` and `sessions` should survive offline restarts. Active session draft → `localStorage` for fastest recovery.

---

## Design Tokens

All defined in `design-system.md`. The handoff bundle's `tokens.jsx` mirrors them as a flat JS object (`GT_TOKENS`) — handy as a sanity check.

Key values:

```
bg.0  #121212    bg.1  #1E1E1E    bg.2  #232323    bg.3  #2C2C2E
text  #FFFFFF / #E0E0E0 / #A1A1A6 / #6C6C70
accent.purple  #A78BFA   (primary)  hover #B99DFB   pressed #9570F9
accent.green   #30D158
accent.orange  #FF9F0A
accent.blue    #0A84FF
success #30D158   warning #FF9F0A   error #FF453A
sep #38383A   border #3D3D3F   border-hover #48484A
radius  sm:8 md:12 lg:16 xl:20 pill:9999
spacing 4 8 12 16 24 32 40 48 (8px grid)
font  -apple-system, "SF Pro Display", "SF Pro Text", system-ui, ...
mono  ui-monospace, "SF Mono", Menlo, ...
```

The accent is configurable (Tweak in the prototype). Wire it as a single CSS var (`--accent`) so the user can re-skin without rebuilding.

---

## Assets

- **Icons**: outline style, 24px, 2px stroke. Use [Lucide](https://lucide.dev) — every icon in `tokens.jsx → I.*` has a Lucide equivalent (`Plus`, `Check`, `ChevronRight`, `ChevronLeft`, `X`, `Flame`, `Zap`, `Dumbbell`, `Home`, `History`, `TrendingUp`, `Pencil`, `Upload`, `Pause`, `Play`, `Trophy`).
- **Section emojis**: 🔥 ⚡ 🏋️ ➕ — keep these as plain Unicode (the coach uses them in messages; mirroring keeps the upload→preview mapping obvious).
- **No imagery, photos or illustrations** in the current scope.

---

## Files

| File | Purpose |
|---|---|
| `GymTracker.html` | Entry point — open in a browser to see the prototype |
| `app.jsx` | App shell, routing state, Tweaks panel wiring |
| `screens.jsx` | Home, Detail, Upload, Summary, History, SessionDetail, Progress + chart components |
| `active.jsx` | The three Active-workout variants (List / Focus / Ledger) + ActiveHeader |
| `tokens.jsx` | Design tokens, sample data, parser, icon set |
| `design-system.md` | **Source of truth** for colors, typography, spacing, radii, motion |
| `ios-frame.jsx`, `design-canvas.jsx`, `tweaks-panel.jsx` | Presentation scaffolding — do **not** port |

---

## Implementation order (suggested)

1. Tokens + Tailwind config (from `design-system.md`)
2. Primitive components: `Button`, `Card`, `Pill`, `SetCheck`, `Stepper`, `MetricCard`, `BigField`
3. Store + persistence (Dexie schema)
4. Static screens: Home, Detail, History, SessionDetail, Progress (with hand-rolled SVG charts)
5. Upload + parser
6. Active-workout variant A (List) — most user-time spent here
7. Summary + PR detection
8. Variants B & C as feature flags
9. Polish: animations, rest timer, offline indicator, reduced-motion

Good luck. Ping the user with questions on parser edge cases — coach messages will be messier than the sample.
