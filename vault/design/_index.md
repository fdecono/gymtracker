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

**Dark Mode Palette** (Material Design approach):
- **Background**: `#121212` (not pure black - reduces eye strain)
- **Surface elevated**: `#1E1E1E`, `#232323` (Material elevation levels)
- **Primary (Purple)**: `#A78BFA` (desaturated for dark mode)
- **Text primary**: `#E0E0E0` (87% white)
- **Contrast ratios**: WCAG AA minimum (4.5:1 for text)

**Design Rationale**:
- Not pure black (#000000) to reduce eye strain
- Purple primary desaturated for better dark mode legibility
- Material elevation system for depth hierarchy

## Typography
[To be defined during component design]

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
[To be populated as components are designed]

### Touch Target Guidelines
- **In-workout actions**: 48dp minimum (large, thumb-friendly)
- **General UI**: 44pt minimum
- **Critical actions**: +/- buttons, checkboxes, timers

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

## Design North References
[User will provide existing design research from previous projects]

## Reference Documents
- Deep dive: [[../docs/foundation/ux-patterns.md]]
- Product context: [[../product/_index]]
- Architecture: [[../architecture/_index]]
