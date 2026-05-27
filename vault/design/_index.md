---
title: Design System Overview
type: index
category: design
status: researched
last-updated: 2026-05-06
---

# Design System Overview

## UX Principles

1. **Speed over features**: Fewer taps = higher retention
2. **Offline-first**: Gym environments often have poor connectivity
3. **One-handed operation**: Users hold weights while logging
4. **Smart defaults**: Auto-populate previous weights/reps (1-3 tap max per set)
5. **Dark mode only**: Battery savings, reduced eye strain
6. **Progressive disclosure**: Show what's needed now, hide complexity

## Color System

### Background Elevation (Apple Pattern)
Following Apple's "elevation through color" (no drop shadows):

| Elevation | Background | Use Case |
|-----------|------------|----------|
| Base (0) | `#121212` | Page background, main container |
| Elevated (1) | `#1E1E1E` | Cards, modals, primary surfaces |
| Elevated (2) | `#232323` | Nested cards, dropdowns |
| Elevated (3) | `#2C2C2E` | Deeply nested elements |

### Primary Colors
- **Purple Primary**: `#A78BFA` (brand color, primary actions)
- **Purple Hover**: `#B99DFB` (+10% lightness)
- **Purple Pressed**: `#9570F9` (-10% lightness)

### Text Hierarchy (Apple Pattern)
- **Primary Label**: `#FFFFFF` (100% opacity, 21:1 contrast)
- **Secondary Label**: `#E0E0E0` (87% opacity, 14:1 contrast)
- **Tertiary Label**: `#A1A1A6` (60% opacity, 7:1 contrast)
- **Quaternary Label**: `#6C6C70` (38% opacity, disabled)

### Accent Colors (Brighter for Dark Mode)
- **Success Green**: `#30D158` (PRs, completed)
- **Warning Orange**: `#FF9F0A` (rest timer warnings)
- **Error Red**: `#FF453A` (destructive actions)
- **Info Blue**: `#0A84FF` (informational)

### Borders & Separators
- **Separator**: `#38383A` (dividers, table borders)
- **Border Subtle**: `#3D3D3F` (card borders, inputs)
- **Border Focus**: `#A78BFA` (input focus, active outline)

**Design Rationale**:
- Not pure black (#000000) to reduce eye strain (per Apple HIG)
- Elevation through color, not shadows (per Apple dark mode)
- Purple primary for brand differentiation (vs competitors' blue/teal)
- WCAG AA+ compliance for all text

## Typography

**Font Stack**: System fonts (-apple-system, SF Pro, Segoe UI, Roboto)

**Mobile Type Scale**:
- Display H1: 32px / 700 weight (page titles, workout name)
- Heading H2: 24px / 600 weight (section headers, exercise names)
- Heading H3: 20px / 600 weight (card titles)
- Body Large: 18px / 400 weight (important body, set details)
- Body: 16px / 400 weight (default text)
- Body Small: 14px / 400 weight (captions, metadata)

**Desktop Type Scale**: H1 → 48px, H2 → 32px, H3 → 24px (body stays same)

## Interaction Patterns

### Workout Logging (The "Strong Pattern")
- **Tap checkbox** → mark set complete (1 tap)
- **Auto-populate** next set with same weight/reps
- **+/- buttons** for adjustments (48dp touch targets)
- **Rest timer** auto-starts after logging set

### Navigation
- **Bottom tab bar** (3-5 tabs): Workouts / History / Plans / Progress / Settings
- **65% increase** in engagement vs hamburger menu
- **Touch targets**: 48dp (Android) / 44pt (iOS) minimum

### Must-Have Features (MVP)
- Offline-first architecture (IndexedDB)
- Fast logging (1-3 taps per set)
- Auto-starting rest timer with background notifications
- Calendar view workout history
- Dark mode with purple accents

## Component Library

See full specs in `docs/design-system.md`

### Key Components

**Buttons**:
- Primary: Purple `#A78BFA` background, 48px min-height
- Secondary: Purple outline, transparent background
- Ghost: Text link style with underline

**Inputs**:
- Standard: 48px min-height, `#1E1E1E` background
- Number input (in-workout): 64px min-height, 24px font size (large for glanceability)

**Cards**:
- Background: `#1E1E1E` (Elevated 1)
- Border: 1px solid `#3D3D3F`
- Border radius: 12px
- Padding: 16px

**Bottom Navigation**:
- Fixed, 64px height
- Frosted glass: `rgba(30,30,30,0.9)` + backdrop blur
- 5 tabs max: Workouts / History / Plans / Progress / Settings

**Set Logging Controls**:
- Checkbox: 48x48px (large touch target)
- +/- steppers: 48x48px
- Number inputs: 64px height (extra large for in-workout)

### Touch Target Guidelines
- **In-workout actions**: 48dp minimum (large, thumb-friendly)
- **General UI**: 44pt minimum
- **Critical actions**: +/- buttons, checkboxes, timers
- **Adjacent spacing**: 8px minimum between targets

## UX Research Insights

**User Pain Points**:
- Connectivity issues in basement gyms (offline mode critical)
- Subscription paywalls blocking basic features
- Missing offline mode in competitors
- Too many taps to log a set

**Best Practices**:
- Bottom navigation 65% better engagement vs hamburger menu
- Auto-starting rest timer reduces friction
- Calendar view workout history aids long-term tracking
- Dark mode default for gym environments

## Open Questions

### UX
1. **Onboarding flow**: Immediate plan import or guided tour first?
2. **Empty states**: Create sample plan or prompt user to import?
3. **Superset UI**: Vertical line + lettering or horizontal grouping?
4. **Plate calculator**: Inline during weight input or separate tool?

## Spacing System (Apple 8px Grid)

Base unit: **8px**

| Token | Value | Usage |
|-------|-------|-------|
| space-2 | 8px | Minimum tap padding, compact lists |
| space-4 | 16px | Card padding, form field gap |
| space-6 | 24px | Section padding, card gap |
| space-8 | 32px | Large section padding |
| space-12 | 48px | Page padding (top/bottom) |

## Motion & Animation (Apple Patterns)

**Duration**:
- Fast: 150ms (button press, micro-interactions)
- Normal: 250ms (modal open, navigation)
- Slow: 400ms (page transitions)

**Easing**: `cubic-bezier(0.25, 0.1, 0.25, 1)` (ease-out)

**Reduced Motion**: Always respect `prefers-reduced-motion` media query

## Design North References

### Applied Research
- `docs/design-north/apple-macbook-pro-dark.md` — Dark mode elevation, text hierarchy, components
- `docs/design-north/apple.md` — Typography scale, spacing system, interaction patterns

### Key Adaptations from Apple
1. **Elevation model**: Color-based elevation (no shadows) — Adopted ✅
2. **Background scale**: `#121212` → `#1E1E1E` → `#232323` → `#2C2C2E` — Adapted (started at #121212, not #000)
3. **Text hierarchy**: 4-level opacity system — Adopted ✅
4. **Typography**: System font stack, mobile-first scale — Adopted ✅
5. **Spacing**: 8px base grid — Adopted ✅
6. **Motion**: 150-400ms range, ease-out — Adopted ✅
7. **Accent colors**: Brighter for dark mode (+10-15% vs light) — Adapted (replaced blue with purple)

## Feature Design Notes

- [[progress-screens.md]] — Progress/stats screen UX patterns and design (researched, Phase 0-2)

## Reference Documents
- **Master design system**: `docs/design-system.md` (full specifications)
- Deep dive: `docs/foundation/ux-patterns.md`
- Product context: `vault/product/_index.md`
- Architecture: `vault/architecture/_index.md`
