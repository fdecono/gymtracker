# Handoff: GymTracker Splash Screen (v10)

## Overview

Animated launch splash for GymTracker. The wordmark builds itself: `G` and `T` appear overlapping at the center of the screen, then slide apart into their natural slots while `ym` and `racker` fade in to complete the name. A small `DEVELOPED BY FEFI` credit fades in at the bottom afterwards.

## About the Design Files

`splash.html` and `splash-component.jsx` in this folder are **reference prototypes built in HTML/React** — they show exact timings, easings, colors, and typography. The job is to **port this into the GymTracker codebase** using its routing/state primitives. If the app is Next.js the splash typically lives in `app/(splash)/page.tsx` or as an overlay component shown on first mount before the main shell hydrates. If it's a PWA shell, render it as the first child of the app root and unmount after the animation completes.

## Fidelity

**High-fidelity.** Colors, font weights, letter-spacing, timings, and easings are final. Match them exactly.

## Visual spec

### Canvas
- Full viewport, dark
- Background: radial gradient
  `background: radial-gradient(ellipse 70% 60% at 50% 42%, #3A1E78 0%, #1F0D52 50%, #0B0420 100%);`
- Two ambient corner glows layered on top:
  `background: radial-gradient(circle at 18% 75%, rgba(167,139,250,0.18) 0%, transparent 35%),`
  `radial-gradient(circle at 85% 22%, rgba(167,139,250,0.12) 0%, transparent 30%);`

### Wordmark
Centered horizontally and vertically.

- `font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif`
- `font-size: 62px`
- `font-weight: 800`
- `letter-spacing: -1.8px`
- `line-height: 1`
- `white-space: nowrap`
- The word is rendered as 4 spans (so each piece can animate independently):
  - `<span>G</span>` `<span>ym</span>` `<span>T</span>` `<span>racker</span>`

#### "Gym" letters (G + ym)
- `color: #000000` (pure black fill)
- `-webkit-text-stroke: 1.8px #6B47C7` (purple contour)
- `paint-order: stroke fill` (fill paints over stroke — avoids artifacts inside letter counters)
- `text-shadow: 0 6px 22px rgba(0,0,0,0.55)`

#### "Tracker" letters (T + racker)
- `color: #6B47C7` (purple fill)
- `-webkit-text-stroke: 1px #000000` (thin black contour)
- `paint-order: stroke fill`
- `text-shadow: 0 6px 24px rgba(107,71,199,0.55)` (only on the `T` span — for a subtle glow)

### Footer credit
- Pinned 56px from the bottom, centered
- Text: `DEVELOPED BY FEFI` — but split so "Fefi" gets emphasis:
  - Wrap: `color: rgba(255,255,255,0.42)`, `font-weight: 500`
  - "Fefi" span: `color: rgba(255,255,255,0.72)`, `font-weight: 600`
- `font-size: 11px`, `letter-spacing: 1.8px`, `text-transform: uppercase`

## Animation timeline (≈3s total)

The clock starts at component mount (`t=0`). All easings stated explicitly; everything else is linear.

| t (s)     | Element     | What                                                                                          |
|-----------|-------------|-----------------------------------------------------------------------------------------------|
| 0.00      | All         | Hidden (`opacity: 0`)                                                                         |
| 0.15      | G, T        | Animation kicks off. Both fade in from `opacity: 0 → 1` with a subtle `translateY(6px → 0)`.  |
| 0.15–0.43 | G, T        | They sit overlapping at screen center. G is translated `+154px` right of its natural slot; T is translated `+28px` right of its natural slot. These specific offsets put each letter's optical center on the screen's vertical axis. |
| 0.43–0.83 | G, T        | Hold position (both still at screen center).                                                  |
| 0.83–1.75 | G, T        | Slide back to their natural inline-flex slots — `translateX → 0`. G travels left ~154px; T travels left ~28px. Easing: `cubic-bezier(0.7, 0, 0.25, 1)`. Total animation duration on G and T is **1.6s**, started at `t=0.15s`. |
| 1.75–2.15 | ym          | Fade in with `translateY(4px → 0)` — 0.55s, `ease-out`, starting at `t=1.6s`.                 |
| 1.85–2.25 | racker      | Same fade as ym, starting at `t=1.7s` (chained 0.1s after ym).                                |
| 2.30–3.00 | Fefi footer | Fades in (`opacity: 0 → 0.9`) with `translateY(4px → 0)` — 0.7s `ease-out`.                   |

### Keyframes (pasteable)

```css
@keyframes gtIn {
  0%   { opacity: 0; transform: translateX(var(--gt-center)) translateY(6px); }
  18%  { opacity: 1; transform: translateX(var(--gt-center)) translateY(0); }
  45%  { opacity: 1; transform: translateX(var(--gt-center)) translateY(0); }
  100% { opacity: 1; transform: translateX(0) translateY(0); }
}
@keyframes letterFill {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes tagFade {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 0.9; transform: translateY(0); }
}
```

Per-element animation declarations:

```css
.gt-letter-G { --gt-center: 154px; animation: gtIn 1.6s cubic-bezier(0.7, 0, 0.25, 1) 0.15s forwards; opacity: 0; }
.gt-letter-T { --gt-center:  28px; animation: gtIn 1.6s cubic-bezier(0.7, 0, 0.25, 1) 0.15s forwards; opacity: 0; }
.gt-letter-ym     { animation: letterFill 0.55s ease-out 1.6s forwards; opacity: 0; }
.gt-letter-racker { animation: letterFill 0.55s ease-out 1.7s forwards; opacity: 0; }
.gt-footer        { animation: tagFade 0.7s ease-out 2.3s forwards;   opacity: 0; }
```

### Calibration note

The `+154px` and `+28px` offsets are tuned for the exact font + weight + letter-spacing values above. If you swap the font (e.g. to a custom Display family), re-measure. The principle: each value equals `(wordmark optical center − letter's natural optical center)`. Easiest way to verify: temporarily set `animation-play-state: paused` at 30%, screenshot, confirm G and T sit visually centered.

If you want a font-size-independent implementation, render the wordmark twice in DOM (once as the static final state, once as the animating letters) and read positions via `getBoundingClientRect()`. For a one-off splash that's overkill; the hardcoded values are fine.

## When to dismiss

Two reasonable triggers:
1. **Time-based**: dismiss the splash component ~3.5s after mount (full animation completes at ~3.0s; a 500ms buffer feels safe).
2. **Ready-based**: dismiss when the app's first store is hydrated and primary route is ready. Skip the timer if hydration finishes early *but* respect a minimum hold of ~1.8s (so the animation isn't cut mid-stride).

Use whichever fits the codebase. If unsure, do (2) with a 1.8s minimum + a 3.5s fallback.

### Reduced motion

Honor `prefers-reduced-motion: reduce`:

```css
@media (prefers-reduced-motion: reduce) {
  .gt-letter-G, .gt-letter-T, .gt-letter-ym, .gt-letter-racker, .gt-footer {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
```

This snaps the wordmark and footer to their final state immediately.

## Design tokens (splash-specific)

| Role                | Value                  |
|---------------------|------------------------|
| Background top      | `#3A1E78`              |
| Background mid      | `#1F0D52`              |
| Background bottom   | `#0B0420`              |
| Accent purple       | `#6B47C7`              |
| Wordmark "Gym" fill | `#000000`              |
| Wordmark contour    | Purple (`#6B47C7`)     |
| Footer base color   | `rgba(255,255,255,0.42)` |
| Footer emphasis     | `rgba(255,255,255,0.72)` |

## Files

| File                    | Purpose                                                                          |
|-------------------------|----------------------------------------------------------------------------------|
| `splash.html`           | Self-contained reference page — open in a browser to see the splash play live    |
| `splash-component.jsx`  | The React component as built (uses inline styles + the keyframes from this README) |
| `README.md`             | You're reading it                                                                |

## Implementation order (suggested)

1. Drop the keyframes into your global stylesheet.
2. Create `<SplashScreen />` rendering 4 spans + the footer with the inline styles or matching utility classes.
3. Wire it as the first child of the app root, dismissed via your chosen trigger.
4. QA: verify the G/T centering at 320px-wide viewports too — the offsets should still land approximately centered. If the wordmark wraps on a tiny phone, scale font-size down (`clamp(48px, 14vw, 62px)`) and re-calibrate the offsets.
