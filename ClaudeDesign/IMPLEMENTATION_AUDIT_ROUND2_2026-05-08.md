# GymTracker — Implementation Audit, Round 2

**Date:** 2026-05-08
**Reviewed against:** `ClaudeDesign/design_handoff_gymtracker/` (README.md + design-system.md, plus `screens.jsx` and `active.jsx` for canonical layouts)
**Implementation:** `frontend/` (Next.js 16, React 19, Tailwind v4)
**Live:** http://localhost:3001

Round-1 fixes (Home, mobile frame, bottom-nav trim, h1 sizing) all landed cleanly — confirmed via DOM inspection (`marginLeft: 521px`, `h1 fontSize: 34px`, nav has `Workouts / History / Progress` only). This round audits the remaining 7 screens. Items are **P0** (blocking) / **P1** (visible mismatch) / **P2** (polish).

---

## Quick status by screen

| Design screen | Implementation route | Status |
|---|---|---|
| 1. Home | `/` (`app/page.tsx`) | ✅ Round-1 done |
| 2. Upload | `components/PlanImport.tsx` (modal in `/plans`) | 🔴 Wrong shape, wrong host |
| 3. Workout preview | absent (folded into expanded `/plans` row) | 🔴 Wrong screen |
| 4. Active workout (3 variants) | `/workout` (`app/workout/page.tsx`) | 🔴 Doesn't match any variant |
| 5. Session summary | absent (inline success card in `/workout`) | 🔴 Missing |
| 6. History | `/history` (`app/history/page.tsx`) | 🟠 Layout wrong |
| 7. Session detail | absent (inline expand in `/history`) | 🔴 Missing |
| 8. Progress | `/progress` (`app/progress/page.tsx`) | 🔴 Empty placeholder |
| (out of scope) | `/settings` (`app/settings/page.tsx`) | 🟡 Dead route — delete or hide |

Plus one carry-over from round 1: **BottomNav still mounts on `/workout`** — needs to be hidden during active sessions.

---

## Cross-cutting issues

These are visible on most non-Home screens. Fixing them once unblocks everything else.

### A. `px-4 py-8 md:px-6 md:py-12` everywhere `[P0]`

`/plans/page.tsx` line 89, 107 · `/workout/page.tsx` line 235 · `/history/page.tsx` line 56, 74 · `/progress/page.tsx` line 4 · `/settings/page.tsx` line 4 — all use the same desktop-aware padding wrapper. The mobile frame (round 1) caps width at 428 px, so these `md:` overrides never apply but they do leave the wrong vertical padding. The spec uses `60px` top safe-area + `32px` bottom (matches what Home already does at `app/page.tsx` line 26). Replace with the Home pattern across the board.

### B. Units: `lbs` is hardcoded everywhere `[P1]`

`PlanImport.tsx` line 314, 329, 397–400 · `ExerciseCard.tsx` line 93 · `app/plans/page.tsx` line 314 · `app/history/page.tsx` line 336 — all show `lbs`. The design uses **kg** (the coach messages reference kg). This is also what the spec calls for: "volume = Σ(weight × reps) over completed sets; PR if Press Militar weight ≥ 50". Either flip to kg globally, or thread a unit preference and default to kg.

### C. BottomNav still renders during active workout `[P0, carry-over]`

`components/BottomNav.tsx` has no path-based hide. `app/layout.tsx` line 55 mounts it unconditionally. Spec (README §Tabs): "Hidden during active workout."

```tsx
// in BottomNav.tsx, near the top of the component
import { usePathname } from "next/navigation";
const pathname = usePathname();
if (pathname?.startsWith("/workout")) return null;
```

The floating Finish CTA the spec calls for would otherwise overlap the nav.

---

## Screen-by-screen findings

### §3 + §2 — Workout preview *and* Upload are folded into `/plans` `[P0]`

The implementation has **one route** (`/plans`) that combines a list of saved plans, an accordion preview-on-expand, and a modal for importing. The spec separates these into distinct screens.

**Spec — Upload (§2):** dedicated screen with `Cancel · "New workout" · Save` top bar, a segmented control toggling between **Paste message** (default) and **Manual**. Paste mode: a `<textarea>` (mono 13px / line-height 1.55 / `#1E1E1E` bg / 14-radius) and a *live* "Parsed preview" card below it. Manual mode: title input + exercise cards (with sets/reps/weight steppers) + dashed "Add exercise" button.

**Spec — Workout preview (§3):** dedicated screen with sectioned layout. Each section is a 16-radius card. Section header is `🔥 Entrada` style (emoji + section name + optional `(N rondas / M min)` meta). Each exercise row: name on the **left**, target on the **right** in mono `#A1A1A6`. A **floating** "Start workout →" CTA pinned 28 px from bottom, full-width, accent fill, accent shadow `0 12px 30px accent.primary*0.27`.

**Implementation issues:**

`components/PlanImport.tsx` — the import modal:
- Wraps content as a modal/bottom-sheet (line 605–622). Spec wants a full screen, not a modal. Routing should be `/plans/new` or similar.
- Step 1 is a "method selection" choice between **CSV upload** and **Text paste** (line 222–308). Spec has no CSV path; the toggle is between **Paste message** and **Manual**. Manual mode does not exist anywhere in the codebase.
- Parsing is gated behind a "Parse & Preview" button (line 430–440) and transitions to a separate preview step. Spec wants the parsed preview to render **live** while the user types.
- Top bar isn't `Cancel · "New workout" · Save` — it's a Back-arrow then bottom Cancel/Import buttons.
- Textarea `fontFamily: "system-ui"` (line 426). Spec is mono 13 px / line-height 1.55.
- Parser handles bullets, arrows, sections — close to spec but uses 4 internal patterns vs `tokens.jsx → parseCoachMessage`. Functional, just consider porting the canonical regex so seed data round-trips.

`app/plans/page.tsx` — the plans list / preview:
- Title is "Workout Plans" with subtitle "X plan(s) available" + an `Import` button (line 111–127). Spec for Workout preview wants the **plan title** ("Día N — Title") at the top with no extra chrome.
- Expanded preview (line 264–369) renders sections with **uppercase tracking-wide** headers and exercise rows that show name + `X sets × Y reps @ N lbs` together. Spec: emoji-prefixed section header (`🔥 Entrada`), exercise name **left**, target **right** in mono.
- Bottom action row has three buttons (`Start Workout` / `Activate-Deactivate` / `Delete`) — spec wants a single **floating** `Start workout →` CTA pinned to the bottom of the viewport.
- Section pills (`🔥 Entrada / ⚡ Potencia / 🏋️ Principal / ➕ Complementarios`) from the Home cards are not present here.

**Recommended split:**
- `/plans` (this screen) → keep as the list of saved plans, but render rows with the same chrome as the Home `Saved plans` cards.
- `/plans/[id]` → new route for **Workout preview** matching §3 (sectioned cards, mono targets, floating CTA). Replace the accordion-on-row.
- `/plans/new` → new route for **Upload** matching §2 (full screen, top Cancel/Save, paste/manual segmented control, live parsed preview). Delete the modal pattern.

---

### §4 — Active workout: doesn't match any of the three variants `[P0]`

**Files:** `app/workout/page.tsx` · `components/ExerciseCard.tsx` (read for the per-exercise card)

**Spec recap (`active.jsx`, README §4):** every variant shares an `<ActiveHeader>`:
- Sticky top, 85% opaque `#121212` + `backdrop-blur`
- 32×32 close pill on the **left** (bg `#232323`)
- Center: `Día N` eyebrow + workout title (truncated)
- Right: a **timer pill** that shows elapsed time normally and morphs to **rest countdown** with accent fill after a set is completed. Default rest = 90 s.
- Below: **4 px progress bar** representing `done sets / total sets`

A **floating Finish CTA** sits above the bottom edge: glassy `rgba(28,28,30,0.85)` + blur showing `Finish · X/Y sets`. When all sets are done it morphs to **solid accent + glow + `Finish workout ✓`** with a 250 ms transition.

The default variant is **A — List**: vertical stack of exercise cards, each with section eyebrow + N/N counter, exercise name, and a **per-set grid** `[# | weight | reps | ✓]` with column widths `24px / 1fr / 1fr / 40px`, 8 px gap, separated by 0.5 px `#38383A` rules. Inputs are small editable cells; checked rows dim to opacity 0.55 and become read-only. Card border becomes accent (`accent.primary*0.53`) when partially complete.

**Implementation issues:**

`app/workout/page.tsx`:
- Sample workout (line 12–44) hardcodes English exercises (`Bench Press`, `Overhead Press`, `Incline Dumbbell Press`, `Tricep Pushdowns`). Spec uses Spanish coach data (`Press Militar`, `Sentadilla`, etc., with `Día N` prefix). Either seed from `tokens.jsx → GT_SAMPLE_WORKOUTS` or pull from the live plan via `?planId=` (it's already wired in the URL).
- Header (line 237–292) is `<h1>{name}</h1>` with an `End Workout` *outlined-error* button on the right and a meta row below (clock + duration, check + N/N exercises). None of the spec ActiveHeader is implemented:
  - No close pill on the left
  - No `Día N` eyebrow + truncated title
  - No timer pill on the right
  - No 4 px progress bar
  - Not sticky, not 85% opaque, no backdrop-blur
- No **floating Finish CTA**. On `allExercisesComplete` (line 305–354) a green success-tinted card appears **inline** with a `Finish & Save` button (line 342–352). The button is `var(--success)` green; spec is solid accent purple with glow.
- Rest timer is a separate component (`components/RestTimer.tsx`) shown between exercises (line 295–302), not inside the header pill.
- No variant switching. Spec calls out variants A / B / C; only one layout exists, and even that doesn't match A.

`components/ExerciseCard.tsx`:
- Card is an **accordion** that toggles open on click (line 83–84, `setIsActive(!isActive)`). Spec is non-accordion — sets are always visible.
- Header shows name + `X sets × Y reps @ N lbs` + an `N/N` pill badge + a chevron. Spec wants section eyebrow ("Section N · Exercise N/M") + exercise name; sets/reps/weight are inputs in the per-set grid below, not a single text label.
- Has a `Add Note` / `Add Set` button row (line 165–187) that isn't in spec.
- Card border switches to `2px var(--purple-primary)` on `isActive` (line 76–79). Spec: border becomes `accent.primary*0.53` when **partially complete** (state-driven by progress, not by tap).
- Per-set rendering is delegated to `<SetRow>` (line 154–163) — I haven't read `components/SetRow.tsx`, but spec wants the 4-column grid `[# | weight | reps | ✓]` at `24/1fr/1fr/40px`, 8 px gap, 0.5 px `#38383A` separators. Worth verifying SetRow matches.

This screen is the highest-traffic surface in the app (README §Implementation order: "Active-workout variant A — most user-time spent here"). Recommend rebuilding `app/workout/page.tsx` from scratch against `active.jsx` rather than incrementally patching the current shell.

---

### §5 — Session summary: missing entirely `[P0]`

**Spec:** dedicated screen rendered after the user finishes a workout. Big check circle (56×56, `accent.soft` bg, accent fg, top-left). `Workout complete` h1 (28/700) + workout title subtitle. **2×2 grid of metric cards** — Duration / Volume / Sets / PRs. PR card highlights with the accent gradient when count > 0. If PRs > 0, a `New PR` callout card with green trophy icon (e.g. `Press Militar — 52 kg · +2 kg from last session`). Full-width accent **Save & close** CTA.

**Implementation:** The flow goes `/workout → push("/history")` directly on save (line 211). The "completion message" green card at `app/workout/page.tsx` line 305–354 is the closest equivalent, but it lives **inside the active workout page**, not as a destination. There's no 2×2 metric grid (Volume isn't even computed), no PR callout (PRCelebration is a modal that fires *during* the workout, not part of summary), and no "Save & close" pattern.

**Fix:** add `/workout/[id]/summary` as a route. After save, push to it instead of `/history`. Compute `volume = Σ(weight × reps)` from `workoutSets` and pass through. Detect PRs in the summary view (already done in `usePersonalRecords`, just surface here instead of mid-workout).

---

### §6 + §7 — History list & Session detail `[P0]`

**Spec — History (§6):** "History" big title + count. **"This week" summary card** with 3 metrics (sessions / time / PRs). Vertical list of session rows, each row:
- **Left:** date glyph (Mon/DD stacked, 40 px wide)
- **Middle:** workout title + meta `N min · X,XXX kg`
- **Right:** green PR pill if any, then a chevron
- Tap → SessionDetail

**Spec — Session detail (§7):** Back pill (`← History`) at top. Date eyebrow + workout title. **3-column metric strip** — Duration / Volume / PRs. Optional New-PR callout. Per section: card with `🔥 ENTRADA` style header. For each exercise: name + a wrap of small mono set chips like `1 · 30kg × 5`.

**Implementation issues — `app/history/page.tsx`:**

- Title is `Workout History` (line 78) — spec says `History`.
- Subtitle is `X workouts completed` — spec wants the count next to the title, no subtitle.
- List/Calendar toggle (line 87–128) isn't in spec. It's not harmful, but the calendar view adds scope. Either keep it explicitly and document, or drop and align with spec.
- **No "This week" summary card.** The 3-metric overview (sessions / time / PRs) is just missing.
- Row layout (line 199–287) is wrong. Currently it's: `[title + date | duration · sets · time-of-day]`. Spec is: `[40px date glyph | title + "N min · X,XXX kg" | PR pill + chevron]`. Specifically:
  - No 40 px date glyph (Mon/DD stacked) on the left
  - Volume is not computed/shown in the meta
  - No green PR pill on the right
  - No chevron on the right
  - Time of day (`formatTime`) is not in spec — drop it
- Tapping a row uses inline accordion expand (line 290–344) instead of navigating to a Session detail page. Spec says "Tappable → SessionDetail", a separate destination.
- The expanded view shows the heading `Exercise {exerciseId}` (line 325) — that's a **bug**: it's rendering the raw ID like `exercise-1778212023957-0`, not the exercise name. The data has `exerciseName` on each set (saved at `app/workout/page.tsx` line 89) — group by `exerciseName` instead of `exercise_id`.
- Sets render as `Set 1 / weight lbs × reps reps` (line 332–339). Spec for Session detail wants small mono **set chips**: `1 · 30kg × 5`, wrapped horizontally inside the section card.
- No section grouping (`🔥 ENTRADA` style headers) — sets are flat by exercise.

**Fix:**
1. Add `/history/[id]` route for Session detail.
2. Replace inline accordion with `<Link>` navigation to that route.
3. Reshape History rows per spec.
4. Add the "This week" summary card.
5. Fix the `Exercise {exerciseId}` rendering bug.

---

### §8 — Progress: empty placeholder `[P0]`

**File:** `app/progress/page.tsx` (43 lines total)

**Spec:** title "Progress" + "Last 8 weeks" eyebrow. Three primary cards:
1. **Weekly volume bar chart** — 8 bars, last bar in accent, others `#2C2C2E`. Header shows current-week total + green delta pill.
2. **e1RM line chart** for the user's tracked main lift (Press Militar in sample data) — accent gradient fill below the line, accent stroke (2 px), accent dots (last 4 px, others 2 px). Header shows current e1RM + delta over 3 months.
3. **Recent PRs list** — exercise name on the left + value × reps on the right (mono) + green delta below.

**Implementation:** the file has a title "Progress & Analytics", a subtitle, and a single empty-state card. **Zero charts.** This is the largest gap in the codebase — basically nothing has been built.

Hand-rolled SVG is fine (README explicitly says "with hand-rolled SVG charts"). The shapes are simple: 8 rects for the volume bars, a `<path>` polyline + filled `<path>` for the e1RM area, 8 `<circle>`s for the dots, and a stacked list for PRs.

---

### Out-of-scope: `/settings` `[P2]`

`app/settings/page.tsx` exists with a placeholder list (Account / Units / Rest Timer / Notifications / Data Sync / About). Settings is **not in the design scope** and is no longer in the bottom nav. The route is dead — only reachable by typing `/settings` in the URL.

**Choose one:**
- Delete `app/settings/` entirely and revisit in a later phase, or
- Wire a settings entry point somewhere visible (e.g. a small gear icon in the Home top-right) and finish the screen against a future spec.

---

## Tokens & visual fidelity (spot-check)

`globals.css` continues to map tokens correctly (verified round 1). One nit:

- `app/workout/page.tsx` line 309 uses `rgba(48, 209, 88, 0.1)` directly instead of going through a token. Same with several `rgba(167, 139, 250, ...)` literals scattered in `/plans` (line 200) and `/history` (line 211). Consider a small set of derived tokens (e.g. `--purple-soft`, `--success-soft`) so accent re-skinning (mentioned in design system §Tokens — "Wire it as a single CSS var (--accent) so the user can re-skin without rebuilding") still works.

---

## Suggested order of fixes

1. **A** + **C** — drop the `md:` padding pattern site-wide; hide BottomNav on `/workout`. Two small changes that visibly correct most non-Home screens.
2. **§4 Active workout** — rebuild against `active.jsx` Variant A, including the `<ActiveHeader>` (close pill, Día N + truncated title, timer pill with rest morph, 4 px progress bar) and floating Finish CTA. This is where users live.
3. **§5 Session summary** — add `/workout/[id]/summary` route with the 2×2 metric grid + PR callout + Save & close.
4. **§3 + §2 Workout preview & Upload** — split `/plans` into `/plans` (list, matching Home cards), `/plans/[id]` (preview, sectioned + floating Start CTA), and `/plans/new` (full-screen Upload, paste + manual segmented control, live parsed preview).
5. **§6 + §7 History + Session detail** — fix row layout, add `/history/[id]`, fix the `Exercise {exerciseId}` bug, add the "This week" summary card.
6. **§8 Progress** — implement the three charts.
7. **B** Units — flip to kg.
8. **/settings** — delete or hide.

Once 1–4 land, the user-facing flow (open app → start a workout → log sets → finish → see summary → open history) will feel like the design rather than a different app with the right colors.
