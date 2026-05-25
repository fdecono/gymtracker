# GymTracker — Implementation Audit

**Date:** 2026-05-08
**Reviewed against:** `ClaudeDesign/design_handoff_gymtracker/` (README.md + design-system.md)
**Implementation:** `frontend/` (Next.js 16, React 19, Tailwind v4)
**Live:** http://localhost:3001

This is an audit of how closely the current implementation matches the design spec. Tokens (colors, radii, spacing, fonts) are mapped correctly. The deviations live at the **layout, composition, and screen-level**. Items are tagged P0 (blocking) / P1 (visible) / P2 (polish).

---

## 1. Layout shell — desktop-stretched, not mobile-framed `[P0]`

**File:** `frontend/app/layout.tsx`

The body wraps children in `<div className="flex flex-col h-full pb-16">` with no width cap. At desktop widths the page renders full-bleed (1370+ px wide), so the "Workouts" title balloons to ~48–96 px and the cards stretch edge-to-edge.

The design is **mobile-first, primary breakpoint 375–428 px**. On desktop the app should still render in a phone-sized frame, centered.

**Fix:** wrap children in a mobile-width container, e.g.
```tsx
<div className="flex flex-col h-full pb-16 mx-auto w-full max-w-[428px] min-h-screen">
```
Optionally add `border-x border-[var(--separator)]` so the frame is visible on desktop.

---

## 2. Bottom nav has 5 tabs; spec calls for 3 `[P0]`

**File:** `frontend/components/BottomNav.tsx` (lines 6–107)

Current items: `Workouts / History / Plans / Progress / Settings`.
Spec (README §Interactions, §Tabs): **`Workouts / History / Progress`**.

`Plans` and `Settings` are not in the design scope. Either remove them, or hide them behind a non-tab affordance (e.g. a profile/settings icon in the Home top-right).

**Also missing (README §Tabs):** "Hidden during active workout." The nav must not render on the active-workout route. Right now `BottomNav` is mounted unconditionally in `layout.tsx` line 53, so the floating Finish CTA will overlap it.

**Fix:** make `BottomNav` route-aware (read pathname, return null for `/workout/[id]/active` or whatever the active route is), or move it out of the root layout into a route-group layout.

---

## 3. Home page is the wrong screen `[P0]`

**File:** `frontend/app/page.tsx`

Currently renders: `<h1>GymTracker</h1>` + a "No Active Workout" empty-state card with a "Start Workout" button + a 3-up grid of `This Week / Total PRs / Streak` stat tiles.

Spec (README §1 Home / Workouts) calls for, top-to-bottom:

1. 60 px top padding (status bar safe area)
2. **Date label** — `13px / #A1A1A6` (e.g. "Friday, 8 May")
3. **"Workouts" big title** — `34px / 700 / letter-spacing -0.6 / #FFFFFF`
4. **Today's plan card** — `radius-lg` (18 px), `linear-gradient(135deg, accent.soft, #1E1E1E)` background, `1px solid var(--purple-primary)*0.4` border. Contents:
   - Tiny accent eyebrow `TODAY'S PLAN`
   - Workout title (`20/600`)
   - Row: primary `Start workout` CTA (`flex: 1`) + outline `Preview` button
5. **"Saved plans · N" section header row** with `+ Add` pill on the right (opens Upload)
6. **Workout cards** stacked at `gap: 12px`, each one:
   - `radius-lg` (16 px), `bg-elevated-1` (#1E1E1E), `1px solid var(--border)`, padding `14×16`
   - Eyebrow: `Día N` in accent color · dot · "Last Xd ago" in `--text-disabled`
   - Title: `17/600/-0.3` `--text-primary`
   - Meta row: `12/--text-tertiary` — `N exercises · N sets · ~Xmin`
   - Section pill chips at the bottom: `🔥 Entrada`, `⚡ Potencia`, `🏋️ Principal`, `➕ Complementarios` — `bg-elevated-3`, `radius-pill`, 11px text

Sample data is in `ClaudeDesign/design_handoff_gymtracker/tokens.jsx → GT_SAMPLE_WORKOUTS` — port that to seed the store.

**The `This Week / Total PRs / Streak` tiles do not belong on Home.** Those metrics live on the Progress screen (README §8 Progress).

---

## 4. Heading typography is overscaled on desktop `[P1]`

**File:** `frontend/app/globals.css`

```css
h1 { font-size: 32px; font-weight: 700; letter-spacing: -0.5px; }   /* line 146-152 */

@media (min-width: 768px) {
  h1 { font-size: 48px; }                                            /* line 170-173 */
}
```

Two issues:

- **Spec values:** `34px / 700 / -0.6 letter-spacing` (README §Home, design-system.md). Currently `32 / 700 / -0.5` — off by 2 px and 0.1 px on tracking.
- **Desktop override** (`48px @ ≥768px`) shouldn't exist. The app is mobile-first and the desktop view should render the *same* mobile typography inside the 428 px frame (see §1). Drop the `@media` block — typography is content-scale, not viewport-scale, here.

Same applies to `h2` (currently `24 → 32`) and `h3` (currently `20 → 24`). Spec is fixed-size mobile typography.

---

## 5. "1 pending" button is undocumented `[P1]`

The DOM shows a `button` with text `"1 pending"` (likely the `SyncIndicator` component imported in `app/layout.tsx` line 4). Sync UI is fine to have, but the design doesn't specify a "1 pending" pill — verify the visual treatment matches the design system (probably should be a subtle pill in the top-right or part of an offline-state banner, not a floating button).

**File to inspect:** `frontend/components/SyncIndicator.tsx`

---

## 6. Likely-missing screens (verify, not yet inspected)

The `app/` directory has folders for each route:

```
app/history    app/plans    app/progress    app/settings    app/workout
```

No directory matches the design's **Upload** screen (README §2). Upload is the only route to turn a coach's WhatsApp message into a structured workout — without it the user can't create plans. Either Upload was named differently (perhaps under `plans/`) or it isn't built yet.

**Also unverified** — and worth a follow-up audit per screen:

- Active workout — does it implement the **three variants** (List / Focus / Ledger) from `active.jsx`? README §4 says variant A is canonical and must ship; B and C are feature-flagged.
- Active header — sticky 85% opaque `#121212` + backdrop-blur, timer pill that switches to **rest countdown** (accent fill) after a set, 4 px progress bar.
- Floating Finish CTA — glassy → solid-accent morph at full completion, 250 ms transition.
- Session summary — 2×2 metric grid + PR callout + accent gradient on PR card when count > 0.
- Progress charts — hand-rolled SVG (weekly volume bars, e1RM line chart, recent PRs list).
- Parser — `parseCoachMessage` regex from `tokens.jsx` ported into the codebase.

Want me to walk each route and produce a per-screen audit?

---

## 7. Stack notes (informational, not bugs)

- Uses `idb` directly instead of `Dexie` (README recommended Dexie). Functionally equivalent — leave it unless schema migrations get painful.
- No `shadcn/ui` installed. README listed it as a recommendation if starting from scratch; primitives are being hand-rolled, which is fine.
- `next-pwa` ✓ in dependencies.
- React 19.2 + Next 16.2.5 ✓.
- Viewport meta has `maximumScale: 1, userScalable: false` ✓ (correct for PWA).

---

## What's correct

- Token mapping in `globals.css` matches `design-system.md` line-for-line (bg elevations, purple primary/hover/pressed, text 4-level, success/warning/error/info, separator/border/border-hover, radius scale, spacing scale, font stack).
- Body uses `var(--background)` and `var(--foreground)` ✓.
- Bottom nav uses correct active color `var(--purple-primary)` and proper `backdrop-blur` ✓.
- Reduced-motion support is in `globals.css` ✓ (line 209).
- Safe-area inset on body and bottom nav ✓.

---

## Suggested order of fixes

1. **§1** wrap layout in `max-w-[428px]` mobile frame (one-line fix; instantly makes the rest visible at the right scale)
2. **§4** drop the desktop typography overrides
3. **§2** trim bottom nav to 3 tabs + hide on active-workout route
4. **§3** rebuild Home: date eyebrow + "Workouts" title + Today's plan card + Saved plans list with proper card chrome and pill chips
5. **§5** review SyncIndicator visual treatment
6. **§6** per-screen audit on the remaining routes once the shell is right
