# GymTracker v2 — Flows & Screen Specs

Pixel/behaviour spec for every screen. Pair with `GymTracker.html` (visual), `data-model.md` (data), and `../design_handoff_gymtracker/design-system.md` (tokens). Section numbers match the screen index in `README.md`.

Conventions: `bg0 #121212`, `bg1 #1E1E1E`, `bg2 #232323`, `bg3 #2C2C2E`; text `#FFF / #E0E0E0 / #A1A1A6 / #6C6C70`; accent purple `#A78BFA` (soft `rgba(167,139,250,.18)`); success `#30D158`. Card = `bg1`, `1px #3D3D3F`, radius 16, pad 16. Mono = SF Mono for all numbers/targets.

---

## Primary happy path

```
Workouts ─▶ tap "New" ─▶ Builder
                          ├─ add section (kind chips)
                          ├─ "Add exercise" ─▶ Exercise picker ─▶ pick
                          │                                       └─▶ Prescription editor (choose 1 of 4 types) ─▶ Add to workout
                          └─ Save ─▶ back to Workouts
Workouts ─▶ tap workout ─▶ Detail (preview) ─▶ "Start workout" ─▶ Active session
                                              └─ "Repeat" ─▶ Active (pre-filled from last session)
Active session ─▶ log every row ─▶ "Finish workout ✓" ─▶ Summary ─▶ Save & close ─▶ Workouts
                                                                     (session saved to History; PRs recomputed)
Progress ─▶ "Records" ─▶ PR screen ─▶ tap a record ─▶ History/session (PR exercise highlighted)
```

---

## §1 · Workouts index  (tab: Workouts)
The list of templates.

- Title block: date eyebrow `13/#A1A1A6` + "Workouts" `34/700/-0.6`.
- **"Up next" card** (accent gradient `linear-gradient(135deg, accent.soft, bg1)`, border `accent*0.4`, radius 18): eyebrow "UP NEXT", workout title `20/600`, meta line `N exercises · N sets · ~min`, then two buttons — primary **Start workout** (flex 1) + outline **Preview**.
- Section header row: "MY WORKOUTS · N" (uppercase `13/600/#A1A1A6`) + pill **"+ New"** on the right → opens Builder.
- **Workout cards** (gap 12): eyebrow `Día N` (accent) + `· Last Xd ago · N× done`; title `17/600/-0.3`; meta `N exercises · N sets · ~min`; bottom row of section chips (`🔥 Entrada`, `⚡ Potencia`, `🏋️ Principal`, `➕ Complementarios`).
- Tap card → Workout detail. Tap "New"/"+ New" → Builder (empty).

## §2 · Workout detail / preview  (tab: Workouts)
What's coming, before starting.

- Sticky top bar: back pill "‹ Workouts" (left) + **Edit** pill (right → Builder in edit mode).
- Header: `Día N · ~min` eyebrow; title `28/700`; meta `N exercises · N sets · N× done`.
- **Repeat row** (if prior session exists): `bg1` card with repeat icon — "Repeat — last done Nd ago" + sub "Pre-fills last session's weights & reps". Tap → Active (pre-filled).
- **Section cards**: header = emoji + name + (optional `N rondas · M min` for circuit sections). Each item row: left = exercise name `15` + sub `muscle · equipment`; right = **prescription summary** in mono `#A1A1A6` (e.g. `5 × 5 @ 82.5kg`, `10 min · 6 reps/min`, `3 × 60s hold @ 24kg`, `AMRAP 8 min`). Optional section note in italic.
- Floating **"Start workout →"** CTA: pinned 26px from bottom, full-width accent, `box-shadow 0 12px 30px accent*0.27`.
- Start → Active (replace navigation: closing Active returns here, not to a stale state).

## §3 · Workout Builder  (tab: Workouts)
Create/edit a template. The biggest change from v1 (no more paste/parse).

- Top bar: **Cancel** (left, accent text) · "New workout"/"Edit workout" (center) · **Save** (right, accent; disabled-grey until title non-empty).
- **Title input**: borderless, `24/700`, underline `1px bord`, placeholder "Workout name".
- Meta line under title: `N sections · N exercises · N sets` (live).
- **Section card** per section:
  - Row of **kind chips** (scrollable): `🔥 Entrada / ⚡ Potencia / 🏋️ Principal / ➕ Complementarios`; selected = accent soft + accent border. Picking a kind sets the section's `kind` (and default name).
  - **Item rows**: grip handle (drag affordance) + exercise name `15/500` + **tappable prescription summary** (`mono`, accent, "›") which re-opens the prescription editor + trash icon (remove).
  - Dashed **"+ Add exercise"** button → Exercise picker (scoped to this section).
- Footer: **"Add section"** button (`bg2`, layers icon).
- **Save** persists the template and returns to Workouts.

### §3.1 · Exercise picker  (bottom sheet)
Reached from "+ Add exercise". Modal sheet (`bg1`, top radius 22, drag handle, slide-up 280ms, scrim behind).

- Header: "Add exercise" + close.
- **Search field** (`bg2`, search icon) — filters by name.
- **Muscle filter chips** (scrollable): `All / Shoulders / Chest / Back / Legs / Core / Arms / Full body`.
- **Result rows**: 38px movement glyph tile + name `15/500` + sub `muscle · equipment · BW?` + accent "+" affordance. Tap a row → opens Prescription editor for that exercise.
- Dashed **"Create new exercise"** at the bottom → opens an inline create (or routes to the Exercise editor), then continues into the Prescription editor.

### §3.2 · Prescription editor  (bottom sheet)
The 4-type target editor. Sheet titled with the exercise name; footer **"Add to workout"** primary CTA.

- **Type selector**: 2×2 grid of buttons — `Sets × reps · Interval · Duration · AMRAP` (icon + label). Selected = accent soft + accent border. Switching type swaps the fields below; a live `Preview: …` mono line always shows `rxSummary(rx)`.
- Fields per type (use `NumStep` steppers — label + −/value/+; step shown):
  - **Sets**: `Sets` (±1) · `Reps` (±1) · `Weight` (±2.5 kg) · **Bodyweight** toggle (zeroes/【ignores】 weight).
  - **Interval/EMOM**: `Minutes` (±1) · `Reps / min` (±1) · `Load (optional)` (±1 kg).
  - **Duration/hold**: `Sets` (±1) · `Hold` (±5 s) · `Load (optional)` (±2.5 kg).
  - **AMRAP**: `Time cap` (±1 min) · free-text `Target (optional)` (e.g. "3×12", "100 reps").
- "Add to workout" appends `{exId, rx}` to the section (or updates the existing item when editing).

## §4 · Active session  (tab: Workouts; tab bar hidden)
Log the actual work. The screen reads each item's `rx.type` and renders the matching logger.

- **Sticky header**: close (‹, left) → confirm-exit to detail; center = `Día N` eyebrow + truncated title; right = **timer pill** (mono): shows elapsed `mm:ss` normally, flips to **accent rest countdown** `Ns` after a row is completed (default rest 90s). Below: 4px **progress bar** = done rows / total rows.
- **Exercise card** per item: section eyebrow + `done/total` counter; name `17/600`; a **type chip** (Sets × reps / Interval / Duration / AMRAP); a `Target: …` mono caption. Card border turns accent while partially complete; whole card dims (opacity .6) when fully done.
  - **`sets`**: grid `[#] [Weight] [Reps] [✓]` (cols `24 / 1fr / 1fr / 40`). Editable mono cells seeded with the target; ✓ checkbox (48dp) marks done, dims & locks the row.
  - **`duration`**: same grid but the third column is **Time (s)** instead of reps.
  - **`emom`**: a 5-col grid of **per-minute chips** — `Min N` label + the reps achieved (tap toggles done; long-press/tap-edit to adjust reps). One chip per minute.
  - **`amrap`**: one large **"Reps / rounds done"** field + a single big ✓.
- **Floating Finish CTA**: glassy grey "Finish · X/Y sets" → morphs to solid accent **"Finish workout ✓"** + glow when every row is done (250ms). Tap → compute stats → Summary.
- Volume = Σ(weight × reps) over completed `sets`/`duration`/`emom` rows; PR detection per `data-model.md`.

## §5 · Session summary  (tab: Workouts)
- Accent check-circle (56), "Workout complete" `28/700`, workout title subtitle.
- 2×2 metric grid: **Duration / Volume / Sets / PRs**. The PRs card uses the accent gradient when count > 0.
- If PRs > 0: green-trophy callout — `Exercise — value · +Δ from last session`.
- Full-width accent **"Save & close"** → writes the session to History, recomputes PRs, returns to Workouts index.

## §6 · Exercise library index  (tab: Exercises)
- Title "Exercises" `34/700` + **"+ New"** pill (→ Exercise editor).
- **Search field** (`bg2`).
- **Muscle filter chips** (`All` + the 7 muscles).
- **A–Z grouped list**: a small letter header per group, then a `bg1` rounded group containing rows: movement glyph tile + name `15/500` + sub `muscle · equipment` + (green **PR** chip if a record exists) + chevron. Tap → Exercise detail.

## §7 · Exercise detail  (tab: Exercises)
- Back pill "‹ Exercises" + **Edit** pill.
- Name `28/700`; chip row: muscle · equipment · (Bodyweight) · "Used in N workouts".
- Optional form-notes paragraph `14/#E0E0E0`.
- **PR card** (green gradient, trophy): "PERSONAL RECORD · {type}", big value `mono` (`{weight} kg × {reps}` or `{value} reps`), date + "tap to open that session". **Tap → the originating session (highlighted).**
- **e1RM trend card** (if applicable): "Est. 1RM · trend" + current value + `MiniTrend` sparkline.
- **Recent sessions** list: date · workout · green PR chip when this exercise PR'd that day.

## §8 · Exercise editor  (tab: Exercises)
Create/edit a movement.
- Top bar: Cancel · "New/Edit exercise" · Save (disabled until name).
- Fields: **Name** input · **Primary muscle** (pill select, 7 options) · **Equipment** (pill select) · **Default prescription** (pill select of the 4 types — pre-selects the editor type when this exercise is added to a workout) · **Bodyweight** toggle · **Notes / cues** textarea.

## §9 · History  (tab: History)
- **List**: "History" title + count; "This week" summary card (sessions / time / PRs); session rows = date glyph (Mon/DD, 40px) + workout title + meta `N min · X,XXX kg` + green **PR** chip if any + chevron. Tap → Session detail.
- **Session detail**: back pill (label "Back" when arrived via a PR deep-link, else "History"); date eyebrow + workout title; 3-col metric strip Duration / Volume / PRs; per section, a card listing each exercise name (+ green **PR** chip) and a wrap of mono **set chips** rendered per type:
  - `sets`/`duration`: `1 · 60kg × 5` / `1 · 60s @ 24kg`
  - `emom`: `m1 · 6`, `m2 · 6`, …
  - `amrap`: `done · {target or rounds}`
  - **PR-highlight**: when opened via a record deep-link, the matching exercise block gets a green gradient + border and is auto-scrolled into view (`scrollIntoView({block:'center'})`).

## §10 · Progress & Records  (tab: Progress)
- **Progress home**: "Progress" title + "Last 8 weeks". **Records entry card** (accent gradient, trophy) "PERSONAL RECORDS · N records · M this month" → PR screen. **Weekly volume** bar card (8 bars, last in accent, green delta pill). **e1RM line card** for the marquee lift (accent gradient fill + dots, delta over 3mo).
- **Records (PR) screen** — the dedicated PR screen:
  - Back pill "‹ Progress"; "Records" `34/700` + sub "Your best lift on every movement".
  - **Type filter chips**: `All / 1RM / Volume / Reps`.
  - **PR rows** (`bg1` cards): green trophy tile + exercise name `16/600` + sub `{type} · {date} · {Δ}` + right-aligned value `mono 18/700` (`{weight} kg` over `× reps`, or `{value} reps`) + chevron.
  - Footer hint: "Tap any record to jump to the exact session where you set it."
  - **Tap a record → History tab → its session, with the PR exercise highlighted** (same target as §9).

---

## Motion
Route change: 260–280ms `gt-fade` (translateY 8→0 + opacity). Sheet: 280ms slide-up from bottom + scrim. Set complete: 250ms row dim. Finish morph: 250ms. Timer/progress: 300ms width. Respect `prefers-reduced-motion`.
