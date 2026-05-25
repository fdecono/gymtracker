/**
 * GymTracker Design Tokens for React Native
 * Ported from design-system.md (v1.0.0)
 *
 * Design Philosophy:
 * - Dark mode only
 * - 8px spacing grid
 * - 48dp minimum touch targets for in-workout actions
 * - System fonts for native feel
 * - No drop shadows (use background elevation instead)
 */

export const Tokens = {
  // ==================== COLORS ====================

  /** Background colors using elevation principle (lighter = higher z-index) */
  bg: {
    /** Base canvas (#121212) - Main container, page background */
    base: '#121212',
    /** Elevated 1 (#1E1E1E) - Cards, modals, primary surfaces */
    elevated1: '#1E1E1E',
    /** Elevated 2 (#232323) - Nested cards, dropdowns, popovers */
    elevated2: '#232323',
    /** Elevated 3 (#2C2C2E) - Deeply nested elements, tertiary surfaces */
    elevated3: '#2C2C2E',
  },

  /** Purple primary color */
  accent: {
    /** Primary purple (#A78BFA) - CTAs, active states, highlights */
    primary: '#A78BFA',
    /** Hover state (#B99DFB) - +10% lightness */
    hover: '#B99DFB',
    /** Pressed state (#9570F9) - -10% lightness */
    pressed: '#9570F9',
    /** Muted state (#8B75D8) - Disabled purple elements */
    muted: '#8B75D8',
    /** Soft background (rgba) - Purple tinted backgrounds */
    soft: 'rgba(167, 139, 250, 0.15)',
    /** Softer background (rgba) - Lighter purple tint */
    softer: 'rgba(167, 139, 250, 0.1)',
  },

  /** Text hierarchy following Apple's dark mode pattern */
  text: {
    /** Primary label (#FFFFFF, 100% opacity) - Headlines, important text */
    primary: '#FFFFFF',
    /** Secondary label (#E0E0E0, 87% opacity) - Body text, descriptions */
    secondary: '#E0E0E0',
    /** Tertiary label (#A1A1A6, 60% opacity) - Captions, metadata, timestamps */
    tertiary: '#A1A1A6',
    /** Quaternary label (#6C6C70, 38% opacity) - Disabled text, placeholders */
    disabled: '#6C6C70',
  },

  /** Status colors (brighter for dark mode visibility) */
  status: {
    /** Success green (#30D158) - PRs, completed workouts, positive status */
    success: '#30D158',
    /** Warning orange (#FF9F0A) - Rest timer warnings, caution states */
    warning: '#FF9F0A',
    /** Error red (#FF453A) - Destructive actions, failed sets, errors */
    error: '#FF453A',
    /** Info blue (#0A84FF) - Informational callouts, tips */
    info: '#0A84FF',
  },

  /** Status backgrounds (translucent for layering) */
  statusBg: {
    success: 'rgba(48, 209, 88, 0.2)',
    warning: 'rgba(255, 159, 10, 0.2)',
    error: 'rgba(255, 69, 58, 0.2)',
    info: 'rgba(10, 132, 255, 0.2)',
  },

  /** Borders and separators */
  border: {
    /** Separator (#38383A) - Dividers, table borders, section breaks */
    separator: '#38383A',
    /** Subtle border (#3D3D3F) - Card borders, input borders (default) */
    subtle: '#3D3D3F',
    /** Focus border (#A78BFA) - Input focus state, active element outline */
    focus: '#A78BFA',
    /** Hover border (#48484A) - Hover state for bordered elements */
    hover: '#48484A',
  },

  /** Fills for controls (switches, sliders, etc.) */
  fill: {
    primary: '#787880',
    secondary: '#636366',
    tertiary: '#48484A',
  },

  // ==================== SPACING ====================

  /** 8px grid spacing system */
  spacing: {
    /** 4px - Tight spacing (icon + label) */
    xs: 4,
    /** 8px - Minimum tap padding, compact lists */
    sm: 8,
    /** 12px - Default gap between related elements */
    md: 12,
    /** 16px - Card padding, form field gap */
    lg: 16,
    /** 24px - Section padding, card gap */
    xl: 24,
    /** 32px - Large section padding */
    xxl: 32,
    /** 40px - Extra large section padding */
    xxxl: 40,
    /** 48px - Page padding (top/bottom) */
    xxxxl: 48,
    /** 64px - Hero sections, bottom nav height */
    xxxxxl: 64,
  },

  /** Layout-specific spacing */
  layout: {
    /** Page horizontal padding */
    pageHorizontal: 16,
    /** Safe top padding (accounts for status bar) */
    safeTop: 60,
    /** Safe bottom padding (accounts for home indicator) */
    safeBottom: 32,
    /** Bottom navigation height */
    bottomNavHeight: 64,
    /** Minimum touch target size (in-workout actions) */
    touchTarget: 48,
    /** General touch target size */
    touchTargetGeneral: 44,
  },

  // ==================== TYPOGRAPHY ====================

  /** Font family (system fonts for native feel) */
  fontFamily: {
    /** Default sans-serif (uses system font) */
    default: 'System',
    /** iOS system font */
    ios: 'SF Pro Display',
    /** Android system font */
    android: 'Roboto',
  },

  /** Font sizes (mobile-first, React Native uses dp) */
  fontSize: {
    /** 34px - Page titles, workout name (was 32px in web, updated to match design) */
    displayH1: 34,
    /** 24px - Section headers, exercise names */
    headingH2: 24,
    /** 20px - Card titles, sub-sections */
    headingH3: 20,
    /** 18px - Important body text, set details */
    bodyLarge: 18,
    /** 16px - Default body text, descriptions */
    body: 16,
    /** 14px - Captions, metadata, timestamps */
    bodySmall: 14,
    /** 14px - Form labels, button text */
    label: 14,
    /** 12px - Tiny labels, legal text */
    caption: 12,
    /** 13px - iOS-style small text */
    captionIOS: 13,
  },

  /** Font weights */
  fontWeight: {
    /** 400 - Regular text */
    regular: '400' as const,
    /** 500 - Medium emphasis */
    medium: '500' as const,
    /** 600 - Semibold headings */
    semibold: '600' as const,
    /** 700 - Bold headlines */
    bold: '700' as const,
  },

  /** Line heights (as multipliers) */
  lineHeight: {
    /** 1.1 - Tight (display text) */
    tight: 1.1,
    /** 1.2 - Snug (headings) */
    snug: 1.2,
    /** 1.3 - Normal (small text) */
    normal: 1.3,
    /** 1.4 - Relaxed (labels, captions) */
    relaxed: 1.4,
    /** 1.5 - Comfortable (body text) */
    comfortable: 1.5,
  },

  /** Letter spacing */
  letterSpacing: {
    /** -0.6px - Display text */
    tighter: -0.6,
    /** -0.5px - Large headings */
    tight: -0.5,
    /** -0.3px - Headings */
    normal: -0.3,
    /** 0px - Body text */
    none: 0,
    /** 0.2px - Labels */
    wide: 0.2,
    /** 0.3px - Captions */
    wider: 0.3,
    /** 0.5px - Uppercase text */
    widest: 0.5,
  },

  // ==================== BORDER RADIUS ====================

  radius: {
    /** 8px - Buttons, inputs, small cards */
    sm: 8,
    /** 12px - Cards, modals */
    md: 12,
    /** 16px - Large cards, images */
    lg: 16,
    /** 20px - Hero cards */
    xl: 20,
    /** 9999px - Pills, badges, toggle switches */
    pill: 9999,
  },

  // ==================== SHADOWS ====================

  /** Subtle shadows (use sparingly in dark mode) */
  shadow: {
    /** No shadow (default for dark mode) */
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    /** Subtle shadow for modals */
    modal: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 24,
      elevation: 12,
    },
    /** PR badge glow */
    prBadge: {
      shadowColor: '#30D158',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
  },

  // ==================== OPACITY ====================

  opacity: {
    /** Fully visible */
    full: 1.0,
    /** Slightly transparent */
    high: 0.87,
    /** Medium transparency */
    medium: 0.6,
    /** Low transparency */
    low: 0.38,
    /** Disabled elements */
    disabled: 0.4,
    /** Very subtle */
    subtle: 0.15,
  },

  // ==================== ANIMATION ====================

  /** Animation durations (in milliseconds) */
  duration: {
    /** 0ms - Instant feedback */
    instant: 0,
    /** 150ms - Micro-interactions */
    fast: 150,
    /** 250ms - Standard transitions */
    normal: 250,
    /** 400ms - Large content changes */
    slow: 400,
  },

  /** Animation easing */
  easing: {
    /** Standard ease-out */
    standard: 'ease-out',
    /** Sharp emphasis */
    sharp: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
    /** Bounce effect */
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },

  // ==================== GRADIENTS ====================

  /** Common gradients */
  gradient: {
    /** Purple tinted card background */
    purpleCard: ['rgba(167, 139, 250, 0.15)', '#1E1E1E'],
    /** PR success gradient */
    prBadge: ['#30D158', '#34C759'],
    /** Rest timer warning gradient */
    timerWarning: ['#FF9F0A', '#FF8A00'],
  },
} as const;

// Type helper for accessing tokens with autocomplete
export type Tokens = typeof Tokens;

// Export individual token groups for convenience
export const {
  bg,
  accent,
  text,
  status,
  statusBg,
  border,
  fill,
  spacing,
  layout,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  radius,
  shadow,
  opacity,
  duration,
  easing,
  gradient,
} = Tokens;
