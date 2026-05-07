---
title: GymTracker Design System
type: design-system
version: 1.0.0
last-updated: 2026-05-07
status: draft
---

# GymTracker Design System

**Version**: 1.0.0
**Platform**: PWA (Progressive Web App)
**Primary Device**: Mobile (375px - 428px)
**Theme**: Dark mode only
**Design Philosophy**: Speed over features, one-handed operation, minimal cognitive load

---

## Design Principles

### Core Principles (from UX Research)

1. **Speed over features**: Fewer taps = higher retention
2. **Offline-first**: Gym environments often have poor connectivity
3. **One-handed operation**: Users hold weights while logging
4. **Smart defaults**: Auto-populate previous weights/reps (1-3 tap max per set)
5. **Dark mode only**: Battery savings, reduced eye strain
6. **Progressive disclosure**: Show what's needed now, hide complexity

### Interaction Guidelines

- **In-workout actions**: Maximum 1-3 taps per set
- **Touch targets**: 48dp minimum (in-workout), 44pt minimum (general UI)
- **Auto-start rest timer**: Reduce friction after set completion
- **Bottom navigation**: 65% better engagement vs hamburger menu
- **Offline indicators**: Clear visual feedback when offline

---

## Color System

### Dark Mode Foundation

GymTracker uses a **modified Material Design dark theme** with Apple's elevation principles. We use `#121212` instead of pure black `#000000` to reduce eye strain.

#### Background Elevation

Following Apple's dark mode pattern of "elevation through color":

| Elevation | Background | Use Case | Contrast |
|-----------|------------|----------|----------|
| Base (0) | `#121212` | Page background, main container | — |
| Elevated (1) | `#1E1E1E` | Cards, modals, primary surfaces | +12 lightness |
| Elevated (2) | `#232323` | Nested cards, dropdowns, popovers | +17 lightness |
| Elevated (3) | `#2C2C2E` | Deeply nested elements, tertiary surfaces | +26 lightness |

**Design rationale**: Not pure black to reduce eye strain in gym lighting. Lighter backgrounds = higher z-index (no shadows needed).

#### Primary Colors

| Role | Value | Usage | Notes |
|------|-------|-------|-------|
| Purple Primary | `#A78BFA` | Primary actions, active states, highlights | Desaturated for dark mode legibility |
| Purple Hover | `#B99DFB` | Hover state for purple elements | +10% lightness |
| Purple Pressed | `#9570F9` | Pressed/active state | -10% lightness |
| Purple Muted | `#8B75D8` | Disabled purple elements | -20% saturation |

**Why purple**: Brand differentiation from competitors (Strong/Hevy use blue/teal), positive energy association.

#### Text Colors

Following Apple's dark mode text hierarchy:

| Role | Value | Opacity | Usage | Contrast Ratio |
|------|-------|---------|-------|----------------|
| Primary Label | `#FFFFFF` | 100% | Headlines, important text, active elements | 21:1 on `#121212` |
| Secondary Label | `#E0E0E0` | 87% | Body text, descriptions | 14:1 on `#121212` |
| Tertiary Label | `#A1A1A6` | 60% | Captions, metadata, timestamps | 7:1 on `#121212` |
| Quaternary Label | `#6C6C70` | 38% | Disabled text, placeholders | 4.5:1 on `#121212` |

**WCAG Compliance**: All text meets WCAG AA (4.5:1 minimum), primary/secondary meet AAA (7:1).

#### Accent Colors

Brighter variants for dark mode visibility (following Apple HIG):

| Role | Value | Usage |
|------|-------|-------|
| Success Green | `#30D158` | PRs, workout completed, positive status |
| Warning Orange | `#FF9F0A` | Rest timer warnings, caution states |
| Error Red | `#FF453A` | Destructive actions, failed sets, errors |
| Info Blue | `#0A84FF` | Informational callouts, tips |

**Note**: These are 10-15% brighter than light mode equivalents for dark background contrast.

#### Borders & Separators

| Role | Value | Usage |
|------|-------|-------|
| Separator | `#38383A` | Dividers, table borders, section breaks |
| Border Subtle | `#3D3D3F` | Card borders, input borders (default) |
| Border Focus | `#A78BFA` | Input focus state, active element outline |
| Border Hover | `#48484A` | Hover state for bordered elements |

#### Fills & Backgrounds

| Role | Value | Usage |
|------|-------|-------|
| Fill Primary | `#787880` | Switch backgrounds, slider tracks |
| Fill Secondary | `#636366` | Secondary fills |
| Fill Tertiary | `#48484A` | Tertiary fills, inactive states |

---

## Typography

### Font Stack

```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
             "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

**Rationale**: System fonts for native feel, faster loading (no web font downloads), better readability.

### Type Scale (Mobile-First)

| Element | Size | Weight | Line Height | Letter Spacing | Usage |
|---------|------|--------|-------------|----------------|-------|
| Display H1 | 32px | 700 | 1.1 (35px) | -0.5px | Page titles, workout name |
| Heading H2 | 24px | 600 | 1.2 (29px) | -0.3px | Section headers, exercise names |
| Heading H3 | 20px | 600 | 1.3 (26px) | 0 | Card titles, sub-sections |
| Body Large | 18px | 400 | 1.5 (27px) | 0 | Important body text, set details |
| Body | 16px | 400 | 1.5 (24px) | 0 | Default body text, descriptions |
| Body Small | 14px | 400 | 1.4 (20px) | 0 | Captions, metadata, timestamps |
| Label | 14px | 500 | 1.4 (20px) | 0.2px | Form labels, button text |
| Caption | 12px | 400 | 1.3 (16px) | 0.3px | Tiny labels, legal text |

### Type Scale (Desktop/Tablet - 768px+)

| Element | Size | Notes |
|---------|------|-------|
| Display H1 | 48px | +50% from mobile |
| Heading H2 | 32px | +33% from mobile |
| Heading H3 | 24px | +20% from mobile |
| Body scales | Same | Body text doesn't scale up |

### Text Utilities

```css
/* Weight classes */
.font-regular { font-weight: 400; }
.font-medium { font-weight: 500; }
.font-semibold { font-weight: 600; }
.font-bold { font-weight: 700; }

/* Text colors (Tailwind convention) */
.text-primary { color: #FFFFFF; }
.text-secondary { color: #E0E0E0; }
.text-tertiary { color: #A1A1A6; }
.text-disabled { color: #6C6C70; }

/* Truncation */
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
```

---

## Spacing System

### Base Unit: 8px Grid

All spacing uses multiples of 8px for consistent rhythm:

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight spacing (icon + label) |
| `space-2` | 8px | Minimum tap padding, compact lists |
| `space-3` | 12px | Default gap between related elements |
| `space-4` | 16px | Card padding, form field gap |
| `space-6` | 24px | Section padding, card gap |
| `space-8` | 32px | Large section padding |
| `space-10` | 40px | Extra large section padding |
| `space-12` | 48px | Page padding (top/bottom) |
| `space-16` | 64px | Hero sections |
| `space-20` | 80px | Desktop section padding |

### Layout Spacing (Specific Use Cases)

| Use Case | Spacing | Rationale |
|----------|---------|-----------|
| Page horizontal padding | 16px (mobile), 24px (tablet) | Thumb-safe zone |
| Card gap in grid | 16px | Comfortable separation |
| Form field vertical gap | 16px | Scannable forms |
| Bottom nav height | 64px | 48dp target + padding |
| Section vertical padding | 32px (mobile), 48px (desktop) | Visual breathing room |
| Exercise list item padding | 16px | One-handed tappable area |

---

## Shape & Radius

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 8px | Buttons, inputs, small cards |
| `radius-md` | 12px | Cards, modals |
| `radius-lg` | 16px | Large cards, images |
| `radius-xl` | 20px | Hero cards |
| `radius-pill` | 9999px | Pills, badges, toggle switches |

### Shadows & Elevation

**No drop shadows on dark mode** (following Apple HIG). Use background color elevation instead.

Optional subtle glow for focus states:

```css
/* Focus ring */
.focus-ring {
  outline: none;
  box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.4); /* Purple glow */
}

/* Subtle lift for modals (optional) */
.modal-shadow {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
}
```

---

## Components

### Buttons

#### Primary Button (CTA)

```css
/* Default state */
background: #A78BFA; /* Purple */
color: #FFFFFF;
padding: 12px 24px; /* 48px height with text */
border-radius: 8px;
font-size: 16px;
font-weight: 500;
min-height: 48px; /* Touch target */

/* Hover */
background: #B99DFB;

/* Pressed */
background: #9570F9;

/* Disabled */
background: #2C2C2E;
color: #6C6C70;
```

#### Secondary Button (Outline)

```css
background: transparent;
border: 1px solid #A78BFA;
color: #A78BFA;
padding: 12px 24px;
border-radius: 8px;
min-height: 48px;

/* Hover */
background: rgba(167, 139, 250, 0.1);

/* Pressed */
background: rgba(167, 139, 250, 0.2);
```

#### Ghost Button (Text Link)

```css
background: transparent;
color: #A78BFA;
padding: 12px 16px;
font-size: 16px;
text-decoration: underline;

/* Hover */
color: #B99DFB;
```

### Inputs

#### Text Input

```css
background: #1E1E1E; /* Elevated (1) */
border: 1px solid #3D3D3F;
border-radius: 8px;
padding: 12px 16px;
font-size: 16px;
color: #FFFFFF;
min-height: 48px; /* Touch target */

/* Placeholder */
color: #6C6C70;

/* Focus */
border-color: #A78BFA;
box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.3);

/* Error */
border-color: #FF453A;
```

#### Number Input (Weight/Reps - In-Workout)

Special large variant for active workout logging:

```css
background: #232323; /* Elevated (2) */
border: 2px solid #3D3D3F;
border-radius: 12px;
padding: 16px;
font-size: 24px; /* Large for glanceability */
font-weight: 600;
color: #FFFFFF;
text-align: center;
min-height: 64px; /* Extra large touch target */
width: 80px; /* Fixed width for weight/reps */

/* Focus */
border-color: #A78BFA;
box-shadow: 0 0 0 4px rgba(167, 139, 250, 0.3);
```

### Cards

#### Standard Card

```css
background: #1E1E1E; /* Elevated (1) */
border: 1px solid #3D3D3F;
border-radius: 12px;
padding: 16px;

/* Hover (interactive cards) */
background: #232323; /* Elevated (2) */
```

#### Exercise Card (Workout Logging)

```css
background: #1E1E1E;
border: 1px solid #3D3D3F;
border-radius: 12px;
padding: 16px;
margin-bottom: 12px;

/* Active (current exercise) */
border-color: #A78BFA;
border-width: 2px;
background: #232323;
```

### Bottom Navigation

Fixed bottom tab bar (65% better engagement than hamburger):

```css
position: fixed;
bottom: 0;
left: 0;
right: 0;
height: 64px;
background: rgba(30, 30, 30, 0.9); /* Elevated (1) with transparency */
backdrop-filter: blur(20px); /* Frosted glass effect */
border-top: 1px solid #38383A;
padding: 8px 0;
display: flex;
justify-content: space-around;

/* Safe area for iOS */
padding-bottom: env(safe-area-inset-bottom);
```

#### Tab Button

```css
/* Default */
color: #A1A1A6; /* Tertiary */
font-size: 10px;
text-align: center;
min-width: 64px;
padding: 4px 8px;

/* Icon + Label layout */
display: flex;
flex-direction: column;
gap: 4px;
align-items: center;

/* Active */
color: #A78BFA; /* Purple */

/* Icon size */
width: 24px;
height: 24px;
```

### Badges & Pills

#### Status Badge

```css
/* Base */
border-radius: 9999px; /* Pill */
padding: 4px 12px;
font-size: 12px;
font-weight: 500;
text-align: center;
display: inline-flex;
align-items: center;

/* Variants */
/* Active */
background: rgba(167, 139, 250, 0.2);
color: #A78BFA;

/* Success (PR) */
background: rgba(48, 209, 88, 0.2);
color: #30D158;

/* Warning */
background: rgba(255, 159, 10, 0.2);
color: #FF9F0A;

/* Error */
background: rgba(255, 69, 58, 0.2);
color: #FF453A;
```

#### PR Badge (Personal Record)

```css
background: linear-gradient(135deg, #30D158 0%, #34C759 100%);
color: #FFFFFF;
border-radius: 9999px;
padding: 4px 10px;
font-size: 11px;
font-weight: 600;
text-transform: uppercase;
letter-spacing: 0.5px;
box-shadow: 0 2px 4px rgba(48, 209, 88, 0.3);
```

### Set Logging Controls

#### Set Checkbox (Mark Complete)

Primary in-workout action:

```css
/* Unchecked */
width: 48px;
height: 48px; /* Large touch target */
border: 2px solid #3D3D3F;
border-radius: 8px;
background: transparent;

/* Checked */
background: #A78BFA;
border-color: #A78BFA;

/* Checkmark icon */
color: #FFFFFF;
font-size: 24px;
```

#### +/- Stepper Buttons

For adjusting weight/reps:

```css
width: 48px;
height: 48px; /* Touch target */
border-radius: 8px;
background: #232323; /* Elevated (2) */
color: #FFFFFF;
font-size: 24px;
font-weight: 300;
border: 1px solid #3D3D3F;

/* Hover/Press */
background: #2C2C2E; /* Elevated (3) */

/* Active repeat press */
background: #A78BFA;
border-color: #A78BFA;
```

### Rest Timer

Full-screen overlay or prominent card:

```css
/* Timer display */
font-size: 64px;
font-weight: 700;
color: #FFFFFF;
text-align: center;
line-height: 1;

/* Countdown progress ring */
stroke: #A78BFA; /* Purple */
stroke-width: 8px;

/* Warning state (<10 seconds) */
color: #FF9F0A;
stroke: #FF9F0A;

/* Complete state */
color: #30D158;
stroke: #30D158;
```

### Modal / Dialog

```css
/* Backdrop */
background: rgba(0, 0, 0, 0.6);
backdrop-filter: blur(4px);

/* Modal container */
background: #1E1E1E; /* Elevated (1) */
border-radius: 16px;
max-width: 480px;
padding: 24px;
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);

/* Modal header */
font-size: 24px;
font-weight: 600;
color: #FFFFFF;
margin-bottom: 16px;

/* Modal footer (actions) */
display: flex;
gap: 12px;
margin-top: 24px;
```

---

## Interaction States

### Hover (Desktop/Mouse)

- **Cards**: Background lightens to next elevation level
- **Buttons**: Background lightens by 10% or applies overlay
- **Links**: Underline appears or color brightens
- **Transitions**: `200ms ease-out` for all hover states

### Active / Pressed

- **Buttons**: Background darkens by 10% or applies darker overlay
- **Cards**: Scale down slightly (`transform: scale(0.98)`)
- **Haptic feedback**: Use vibration API on mobile for critical actions

### Focus

- **All interactive elements**: 3-4px purple glow outline
- **Ring color**: `rgba(167, 139, 250, 0.4)`
- **No outline suppression**: Always show focus for accessibility

### Disabled

- **Opacity**: 0.4 for entire element, or
- **Background**: `#2C2C2E` with `#6C6C70` text
- **Cursor**: `not-allowed`

---

## Motion & Animation

### Duration

| Speed | Duration | Usage |
|-------|----------|-------|
| Instant | 0ms | Immediate feedback (checkbox check) |
| Fast | 150ms | Micro-interactions (button press) |
| Normal | 250ms | Standard transitions (modal open, navigation) |
| Slow | 400ms | Large content changes (page transition) |

### Easing

```css
/* Standard */
cubic-bezier(0.25, 0.1, 0.25, 1) /* ease-out */

/* Sharp (emphasis) */
cubic-bezier(0.4, 0.0, 0.2, 1) /* Material sharp */

/* Bounce (playful) */
cubic-bezier(0.68, -0.55, 0.265, 1.55) /* Back easing */
```

### Common Animations

```css
/* Fade in */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide up (modals) */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Scale in (cards) */
@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Pulse (rest timer) */
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
```

### Reduced Motion

Always respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Iconography

### Icon System

- **Style**: Outline (not filled) for consistency
- **Stroke width**: 2px for 24px icons, 1.5px for 16px icons
- **Source**: Lucide Icons (tree-shakable, modern, consistent)
- **Fallback**: Heroicons v2 (outline variant)

### Icon Sizes

| Size | Dimensions | Usage |
|------|------------|-------|
| Small | 16x16px | Inline with text, tight spaces |
| Default | 24x24px | Standard UI, buttons, lists |
| Large | 32x32px | Feature icons, empty states |
| XLarge | 48x48px | Bottom nav, prominent actions |

### Icon Colors

- **Default**: Inherit text color
- **Primary action**: `#A78BFA` (purple)
- **Success**: `#30D158` (green)
- **Warning**: `#FF9F0A` (orange)
- **Error**: `#FF453A` (red)
- **Disabled**: `#6C6C70` (quaternary)

---

## Responsive Breakpoints

### Breakpoint Scale

| Name | Min Width | Max Width | Layout |
|------|-----------|-----------|--------|
| Mobile Small | 320px | 374px | Single column, compact |
| Mobile | 375px | 767px | Single column, default |
| Tablet | 768px | 1023px | Two columns optional |
| Desktop | 1024px | 1439px | Max-width container |
| Desktop Large | 1440px+ | — | Wide container |

### Tailwind Breakpoints

```js
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'sm': '375px',  // Mobile default
      'md': '768px',  // Tablet
      'lg': '1024px', // Desktop
      'xl': '1440px', // Desktop large
    }
  }
}
```

### Mobile-First Media Queries

```css
/* Mobile default (no media query) */
.container {
  padding: 16px;
}

/* Tablet and up */
@media (min-width: 768px) {
  .container {
    padding: 24px;
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

---

## Accessibility

### WCAG Compliance

- **Target**: WCAG 2.1 AA minimum, AAA for text
- **Contrast ratios**:
  - Normal text (16px+): 4.5:1 minimum (AA), 7:1 (AAA)
  - Large text (18px+ or 14px bold): 3:1 minimum (AA), 4.5:1 (AAA)
  - UI elements: 3:1 minimum

### Touch Targets

- **Minimum**: 44x44pt (iOS) / 48x48dp (Android)
- **In-workout critical actions**: 48x48dp minimum
- **General UI**: 44x44pt acceptable
- **Spacing**: 8px minimum between adjacent targets

### Screen Reader Support

```html
<!-- Example: Exercise card -->
<div role="article" aria-labelledby="exercise-name">
  <h3 id="exercise-name">Bench Press</h3>
  <button aria-label="Mark set 1 complete" aria-pressed="false">
    <!-- Checkbox icon -->
  </button>
</div>

<!-- Example: Bottom nav -->
<nav aria-label="Main navigation">
  <a href="/workout" aria-current="page">
    <svg aria-hidden="true">...</svg>
    <span>Workout</span>
  </a>
</nav>
```

### Keyboard Navigation

- **Tab order**: Logical flow, no keyboard traps
- **Focus indicators**: Always visible (purple glow ring)
- **Shortcuts** (future):
  - `Space`: Mark set complete
  - `+/-`: Increment/decrement weight
  - `Enter`: Start/stop timer

---

## Implementation Guide

### CSS Variables Setup

```css
:root {
  /* Background Elevation */
  --bg-base: #121212;
  --bg-elevated-1: #1E1E1E;
  --bg-elevated-2: #232323;
  --bg-elevated-3: #2C2C2E;

  /* Purple Primary */
  --purple-primary: #A78BFA;
  --purple-hover: #B99DFB;
  --purple-pressed: #9570F9;
  --purple-muted: #8B75D8;

  /* Text */
  --text-primary: #FFFFFF;
  --text-secondary: #E0E0E0;
  --text-tertiary: #A1A1A6;
  --text-disabled: #6C6C70;

  /* Accents */
  --success: #30D158;
  --warning: #FF9F0A;
  --error: #FF453A;
  --info: #0A84FF;

  /* Borders */
  --separator: #38383A;
  --border-subtle: #3D3D3F;
  --border-hover: #48484A;

  /* Spacing (8px grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 9999px;

  /* Typography */
  --font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
```

### Tailwind Configuration

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class', // Force dark mode
  theme: {
    extend: {
      colors: {
        background: '#121212',
        elevated: {
          1: '#1E1E1E',
          2: '#232323',
          3: '#2C2C2E',
        },
        purple: {
          primary: '#A78BFA',
          hover: '#B99DFB',
          pressed: '#9570F9',
          muted: '#8B75D8',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#E0E0E0',
          tertiary: '#A1A1A6',
          disabled: '#6C6C70',
        },
        success: '#30D158',
        warning: '#FF9F0A',
        error: '#FF453A',
        info: '#0A84FF',
        separator: '#38383A',
        border: {
          DEFAULT: '#3D3D3F',
          hover: '#48484A',
        }
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'pill': '9999px',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'SF Pro Text', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    }
  }
}
```

---

## Design Tokens Export

For design tools (Figma, Sketch):

```json
{
  "color": {
    "background": {
      "base": { "value": "#121212" },
      "elevated-1": { "value": "#1E1E1E" },
      "elevated-2": { "value": "#232323" },
      "elevated-3": { "value": "#2C2C2E" }
    },
    "purple": {
      "primary": { "value": "#A78BFA" },
      "hover": { "value": "#B99DFB" },
      "pressed": { "value": "#9570F9" }
    },
    "text": {
      "primary": { "value": "#FFFFFF" },
      "secondary": { "value": "#E0E0E0" },
      "tertiary": { "value": "#A1A1A6" },
      "disabled": { "value": "#6C6C70" }
    }
  },
  "spacing": {
    "xs": { "value": "4px" },
    "sm": { "value": "8px" },
    "md": { "value": "16px" },
    "lg": { "value": "24px" },
    "xl": { "value": "32px" }
  },
  "borderRadius": {
    "sm": { "value": "8px" },
    "md": { "value": "12px" },
    "lg": { "value": "16px" },
    "pill": { "value": "9999px" }
  }
}
```

---

## Sources & References

### Apple Design Research
- `docs/design-north/apple-macbook-pro-dark.md` - Dark mode elevation, colors, components
- `docs/design-north/apple.md` - Typography, spacing, interaction patterns

### Foundation Research
- `docs/foundation/ux-patterns.md` - Mobile UX best practices, user pain points
- `docs/foundation/PROJECT.md` - Product requirements, target users

### Design Guidelines
- [Apple Human Interface Guidelines - Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- [Material Design - Dark Theme](https://m3.material.io/styles/color/dark-mode)
- [iOS Touch Target Sizes](https://developer.apple.com/design/human-interface-guidelines/layout#Best-practices)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## Version History

**v1.0.0** (2026-05-07)
- Initial design system
- Adapted Apple dark mode patterns for GymTracker
- Defined purple primary color scheme
- Mobile-first component specifications
- Accessibility guidelines (WCAG AA)
- Touch target specifications (48dp in-workout)

---

## Next Steps

1. **Create Figma/Sketch library** with all components and tokens
2. **Implement CSS variables** in Next.js global styles
3. **Build component library** (shadcn/ui customized for GymTracker)
4. **Test with real users** (validate touch targets, contrast ratios)
5. **Iterate on motion** (reduce motion for better battery life)
