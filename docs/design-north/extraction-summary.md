---
title: Design North Extraction Summary
type: design-extraction
date: 2026-05-07
---

# Design North Extraction Summary

This document summarizes the design patterns extracted from Apple research and how they were adapted for GymTracker.

---

## Source Materials

### 1. Apple MacBook Pro (Dark Theme)
**URL**: https://www.apple.com/macbook-pro/
**Captured**: 2026-04-03
**Focus**: Dark mode implementation, elevation model, color system

### 2. Apple Homepage (General)
**URL**: https://www.apple.com/
**Captured**: 2026-04-03
**Focus**: Typography, spacing system, interaction patterns

---

## Key Patterns Extracted

### 1. Elevation Through Color (Not Shadows)

**Apple Pattern**:
- Pure black `#000000` base
- Elevation levels: `#1C1C1E` → `#2C2C2E` → `#3A3A3C`
- No drop shadows in dark mode
- Lighter = higher z-index

**GymTracker Adaptation**:
- Modified base: `#121212` (reduces eye strain per Material Design)
- Elevation levels: `#1E1E1E` → `#232323` → `#2C2C2E`
- Same principle: No shadows, color indicates elevation
- Rationale: Pure black (#000) can cause eye strain in gym lighting

**Impact**: ✅ Adopted with modification

---

### 2. Text Hierarchy (4-Level Opacity System)

**Apple Pattern**:
```
Primary:    #FFFFFF (100% opacity) - 21:1 contrast
Secondary:  rgba(235,235,245,0.6) - ~7:1 contrast
Tertiary:   rgba(235,235,245,0.3) - ~4.5:1 contrast
Quaternary: rgba(235,235,245,0.2) - disabled
```

**GymTracker Adaptation**:
```
Primary:    #FFFFFF (100%) - 21:1 contrast
Secondary:  #E0E0E0 (87%) - 14:1 contrast
Tertiary:   #A1A1A6 (60%) - 7:1 contrast
Quaternary: #6C6C70 (38%) - 4.5:1 contrast (minimum WCAG AA)
```

**Rationale**: Using fixed hex values instead of opacity for consistency across different background elevations

**Impact**: ✅ Adopted with hex values

---

### 3. Accent Colors (Brighter for Dark Mode)

**Apple Pattern**:
- Light mode blue: `#0071e3`
- Dark mode blue: `#0A84FF` (+15% brighter)
- Success green: `#30D158` (vs `#28CD41` in light)
- Error red: `#FF453A` (vs `#FF3B30` in light)

**GymTracker Adaptation**:
- **Replaced blue with purple**: `#A78BFA` (brand differentiation)
- Kept brightened accent colors:
  - Success: `#30D158` (same as Apple)
  - Warning: `#FF9F0A` (same as Apple)
  - Error: `#FF453A` (same as Apple)
  - Info: `#0A84FF` (kept Apple blue for informational only)

**Rationale**: Purple differentiates from competitors (Strong/Hevy use blue/teal)

**Impact**: ✅ Adapted (blue → purple for primary)

---

### 4. Typography Scale (System Fonts)

**Apple Pattern**:
```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", ...;

Hero H1:  56px / 600 weight / 1.07 line-height
H2:       48px / 600 weight / 1.08 line-height
H3:       28px / 600 weight / 1.14 line-height
Body:     17px / 400 weight / 1.47 line-height
Caption:  14px / 400 weight / 1.43 line-height
```

**GymTracker Adaptation** (Mobile-First):
```css
font-family: Same stack (system fonts for native feel)

Display H1:  32px / 700 weight / 1.1 (mobile), 48px (desktop)
H2:          24px / 600 weight / 1.2 (mobile), 32px (desktop)
H3:          20px / 600 weight / 1.3
Body Large:  18px / 400 weight / 1.5
Body:        16px / 400 weight / 1.5
Body Small:  14px / 400 weight / 1.4
```

**Rationale**: Smaller base sizes for mobile screens, scale up on desktop

**Impact**: ✅ Adapted for mobile-first

---

### 5. Spacing System (8px Grid)

**Apple Pattern**:
- Base unit: 8px
- Common values: 8, 16, 24, 32, 48, 64, 80, 96px
- Section padding: 80-100px vertical
- Card padding: 24px

**GymTracker Adaptation**:
```
Base unit: 8px (same)
Tokens: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80px
Mobile section padding: 32px vertical (vs 80px - tighter for mobile)
Card padding: 16px (vs 24px - tighter for mobile)
Desktop section padding: 48px (vs 80-100px)
```

**Rationale**: Mobile screens need tighter spacing; scale up for desktop

**Impact**: ✅ Adapted for mobile constraints

---

### 6. Border Radius

**Apple Pattern**:
```
Buttons:   8px (small), 12px (large)
Cards:     12-18px
Inputs:    8px
Pills:     980px (full round)
```

**GymTracker Adaptation**:
```
Small:     8px (buttons, inputs)
Medium:    12px (cards, modals)
Large:     16px (large cards, images)
XLarge:    20px (hero cards)
Pill:      9999px (badges, status pills)
```

**Impact**: ✅ Adopted (same values)

---

### 7. Interaction Patterns

**Apple Pattern**:
- Hover: Opacity fade or background lightens
- Duration: 200-300ms
- Easing: `cubic-bezier(0.25, 0.1, 0.25, 1)` (ease-out)
- Focus: Blue ring with glow effect

**GymTracker Adaptation**:
- Hover: Background lightens to next elevation level
- Duration: 150ms (fast), 250ms (normal), 400ms (slow)
- Easing: Same cubic-bezier (ease-out)
- Focus: **Purple ring** (not blue) with glow: `0 0 0 3px rgba(167,139,250,0.4)`

**Impact**: ✅ Adopted (purple focus ring)

---

### 8. Touch Targets

**Apple Pattern** (iOS HIG):
- Minimum: 44x44pt for all interactive elements
- Recommended: 48x48pt for primary actions

**GymTracker Adaptation**:
- General UI: 44x44pt minimum
- **In-workout critical actions**: 48x48dp minimum (checkboxes, +/- buttons, timers)
- **Number inputs (in-workout)**: 64px min-height (extra large for glanceability)
- Adjacent spacing: 8px minimum

**Rationale**: Users holding weights need larger, easier-to-tap controls

**Impact**: ✅ Adopted + enhanced for workout context

---

## Patterns NOT Adopted

### 1. Pure Black Background
**Apple**: Uses `#000000` pure black
**GymTracker**: Uses `#121212` (Material Design recommendation)
**Reason**: Pure black can cause eye strain in gym lighting; `#121212` is easier on eyes

### 2. Backdrop Blur Everywhere
**Apple**: Heavy use of `backdrop-filter: blur(20px)` on navigation
**GymTracker**: Limited use (bottom nav only)
**Reason**: Performance on lower-end devices; battery consumption

### 3. Large Desktop Sizes
**Apple**: 56-80px hero headlines, 100px section padding
**GymTracker**: 32px mobile → 48px desktop headlines, 32-48px section padding
**Reason**: Mobile-first product, gym usage is 95%+ mobile

---

## Component Catalog Mapping

| Apple Component | GymTracker Equivalent | Adaptation |
|-----------------|----------------------|------------|
| DN-01 Dark Navigation | Bottom Tab Navigation | Mobile bottom nav (not top) |
| DN-02 Dark Hero | Workout Name Display | Smaller scale (32px vs 56px) |
| DN-03 Dark Card | Exercise Card | Same elevation model |
| DN-04 Dark Table | History List | Simplified for mobile |
| DN-05 Dark Form Inputs | Input Components | 48px min-height (vs 44px) |
| DN-06 Dark Buttons | Button Components | Purple (vs blue) |
| DN-07 Dark Status Badges | PR Badges, Status Pills | Same pill style |

---

## Color Palette Comparison

| Purpose | Apple Dark | GymTracker | Change |
|---------|-----------|------------|--------|
| Base Background | `#000000` | `#121212` | Modified (+18 lightness) |
| Elevated (1) | `#1C1C1E` | `#1E1E1E` | Similar (+2 lightness) |
| Elevated (2) | `#2C2C2E` | `#232323` | Modified (-9 lightness) |
| Primary Accent | `#0A84FF` (blue) | `#A78BFA` (purple) | Replaced |
| Success | `#30D158` | `#30D158` | Same ✅ |
| Warning | `#FF9F0A` | `#FF9F0A` | Same ✅ |
| Error | `#FF453A` | `#FF453A` | Same ✅ |
| Separator | `#38383A` | `#38383A` | Same ✅ |
| Border | `#3D3D3F` | `#3D3D3F` | Same ✅ |

---

## Typography Comparison

| Element | Apple (Desktop) | GymTracker (Mobile) | GymTracker (Desktop) |
|---------|----------------|---------------------|---------------------|
| Display H1 | 56px | 32px | 48px |
| Heading H2 | 48px | 24px | 32px |
| Heading H3 | 28px | 20px | 24px |
| Body | 17px | 16px | 16px (same) |
| Caption | 14px | 14px | 14px (same) |

**Key difference**: GymTracker scales down for mobile, then up for desktop

---

## Spacing Comparison

| Use Case | Apple | GymTracker (Mobile) | GymTracker (Desktop) |
|----------|-------|---------------------|---------------------|
| Section padding vertical | 80-100px | 32px | 48px |
| Card padding | 24px | 16px | 24px |
| Card gap | 24px | 16px | 24px |
| Form field gap | 16px | 16px | 16px (same) |
| Page horizontal padding | 20px | 16px | 24px |

**Key difference**: Tighter spacing on mobile for smaller screens

---

## Implementation Checklist

- [x] Extract color values from Apple research
- [x] Adapt elevation model (#121212 base vs #000000)
- [x] Define purple primary palette (replace blue)
- [x] Create text hierarchy (4 levels)
- [x] Define typography scale (mobile-first)
- [x] Map spacing system (8px grid)
- [x] Define border radius values
- [x] Specify interaction states (hover, focus, pressed)
- [x] Document touch target sizes (48dp in-workout)
- [x] Create component specifications
- [x] Document motion/animation patterns
- [x] Define accessibility requirements (WCAG AA)
- [ ] Create Figma/Sketch design library
- [ ] Implement CSS variables in Next.js
- [ ] Build component library (shadcn/ui customized)
- [ ] Test color contrast ratios
- [ ] Validate touch targets on real devices

---

## Files Created

1. **`docs/design-system.md`** - Complete design system specification (12,000+ words)
   - Color system with CSS variables
   - Typography scale (mobile + desktop)
   - Component specifications
   - Accessibility guidelines
   - Implementation guide

2. **`vault/design/_index.md`** - Updated with extracted patterns summary

3. **`docs/design-north/extraction-summary.md`** (this file) - Comparison and rationale

---

## References

- Apple Dark Mode HIG: https://developer.apple.com/design/human-interface-guidelines/dark-mode
- Material Design Dark Theme: https://m3.material.io/styles/color/dark-mode
- WCAG 2.1 Guidelines: https://www.w3.org/WAI/WCAG21/quickref/
- iOS Touch Targets: https://developer.apple.com/design/human-interface-guidelines/layout

---

**Next Steps**:
1. Create Figma design library with all tokens and components
2. Implement CSS variables in Next.js `globals.css`
3. Customize shadcn/ui components to match design system
4. Test on real devices (iPhone 13/14, Android Pixel)
5. Validate contrast ratios with accessibility tools
