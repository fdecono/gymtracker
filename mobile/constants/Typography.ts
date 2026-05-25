/**
 * Typography Presets for GymTracker
 * Ready-to-use text styles matching the design system
 */

import { TextStyle } from 'react-native';
import { Tokens } from './Tokens';

/**
 * Text style presets matching design system typography scale
 * Usage: <Text style={Typography.h1}>Page Title</Text>
 */
export const Typography = {
  /** Display H1 (34px/700/-0.6px) - Page titles, workout name */
  h1: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.displayH1,
    fontWeight: Tokens.fontWeight.bold,
    lineHeight: Tokens.fontSize.displayH1 * Tokens.lineHeight.tight,
    letterSpacing: Tokens.letterSpacing.tighter,
    color: Tokens.text.primary,
  } as TextStyle,

  /** Heading H2 (24px/600/-0.3px) - Section headers, exercise names */
  h2: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.headingH2,
    fontWeight: Tokens.fontWeight.semibold,
    lineHeight: Tokens.fontSize.headingH2 * Tokens.lineHeight.snug,
    letterSpacing: Tokens.letterSpacing.normal,
    color: Tokens.text.primary,
  } as TextStyle,

  /** Heading H3 (20px/600/0) - Card titles, sub-sections */
  h3: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.headingH3,
    fontWeight: Tokens.fontWeight.semibold,
    lineHeight: Tokens.fontSize.headingH3 * Tokens.lineHeight.normal,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.primary,
  } as TextStyle,

  /** Body Large (18px/400) - Important body text, set details */
  bodyLarge: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.bodyLarge,
    fontWeight: Tokens.fontWeight.regular,
    lineHeight: Tokens.fontSize.bodyLarge * Tokens.lineHeight.comfortable,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.secondary,
  } as TextStyle,

  /** Body (16px/400) - Default body text, descriptions */
  body: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.body,
    fontWeight: Tokens.fontWeight.regular,
    lineHeight: Tokens.fontSize.body * Tokens.lineHeight.comfortable,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.secondary,
  } as TextStyle,

  /** Body Small (14px/400) - Captions, metadata, timestamps */
  bodySmall: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.bodySmall,
    fontWeight: Tokens.fontWeight.regular,
    lineHeight: Tokens.fontSize.bodySmall * Tokens.lineHeight.relaxed,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.tertiary,
  } as TextStyle,

  /** Label (14px/500/0.2px) - Form labels, button text */
  label: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.label,
    fontWeight: Tokens.fontWeight.medium,
    lineHeight: Tokens.fontSize.label * Tokens.lineHeight.relaxed,
    letterSpacing: Tokens.letterSpacing.wide,
    color: Tokens.text.primary,
  } as TextStyle,

  /** Caption (12px/400/0.3px) - Tiny labels, legal text */
  caption: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.caption,
    fontWeight: Tokens.fontWeight.regular,
    lineHeight: Tokens.fontSize.caption * Tokens.lineHeight.normal,
    letterSpacing: Tokens.letterSpacing.wider,
    color: Tokens.text.tertiary,
  } as TextStyle,

  /** Caption iOS (13px/400) - iOS-style small text */
  captionIOS: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.captionIOS,
    fontWeight: Tokens.fontWeight.regular,
    lineHeight: Tokens.fontSize.captionIOS * Tokens.lineHeight.normal,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.tertiary,
  } as TextStyle,

  // ==================== VARIANTS ====================

  /** Button text (16px/500) */
  button: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.body,
    fontWeight: Tokens.fontWeight.medium,
    letterSpacing: Tokens.letterSpacing.none,
    color: Tokens.text.primary,
  } as TextStyle,

  /** Badge text (12px/500/0.5px uppercase) */
  badge: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: Tokens.fontSize.caption,
    fontWeight: Tokens.fontWeight.medium,
    letterSpacing: Tokens.letterSpacing.widest,
    textTransform: 'uppercase',
    color: Tokens.text.primary,
  } as TextStyle,

  /** PR Badge text (11px/600/0.5px uppercase) */
  prBadge: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: 11,
    fontWeight: Tokens.fontWeight.semibold,
    letterSpacing: Tokens.letterSpacing.widest,
    textTransform: 'uppercase',
    color: Tokens.text.primary,
  } as TextStyle,

  /** Tab bar label (10px/400) */
  tabLabel: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: 10,
    fontWeight: Tokens.fontWeight.regular,
    letterSpacing: Tokens.letterSpacing.none,
    textAlign: 'center',
    color: Tokens.text.tertiary,
  } as TextStyle,

  /** Tab bar label (active) */
  tabLabelActive: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: 10,
    fontWeight: Tokens.fontWeight.medium,
    letterSpacing: Tokens.letterSpacing.none,
    textAlign: 'center',
    color: Tokens.accent.primary,
  } as TextStyle,

  /** Number input (24px/600) - Weight/reps during workout */
  numberInput: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: 24,
    fontWeight: Tokens.fontWeight.semibold,
    textAlign: 'center',
    color: Tokens.text.primary,
  } as TextStyle,

  /** Rest timer display (64px/700) */
  timerLarge: {
    fontFamily: Tokens.fontFamily.default,
    fontSize: 64,
    fontWeight: Tokens.fontWeight.bold,
    lineHeight: 64,
    textAlign: 'center',
    color: Tokens.text.primary,
  } as TextStyle,

  // ==================== COLOR VARIANTS ====================

  /** Primary text color override */
  primary: {
    color: Tokens.text.primary,
  } as TextStyle,

  /** Secondary text color override */
  secondary: {
    color: Tokens.text.secondary,
  } as TextStyle,

  /** Tertiary text color override */
  tertiary: {
    color: Tokens.text.tertiary,
  } as TextStyle,

  /** Disabled text color override */
  disabled: {
    color: Tokens.text.disabled,
  } as TextStyle,

  /** Accent (purple) text color override */
  accent: {
    color: Tokens.accent.primary,
  } as TextStyle,

  /** Success text color override */
  success: {
    color: Tokens.status.success,
  } as TextStyle,

  /** Warning text color override */
  warning: {
    color: Tokens.status.warning,
  } as TextStyle,

  /** Error text color override */
  error: {
    color: Tokens.status.error,
  } as TextStyle,

  // ==================== WEIGHT VARIANTS ====================

  /** Regular weight override */
  regular: {
    fontWeight: Tokens.fontWeight.regular,
  } as TextStyle,

  /** Medium weight override */
  medium: {
    fontWeight: Tokens.fontWeight.medium,
  } as TextStyle,

  /** Semibold weight override */
  semibold: {
    fontWeight: Tokens.fontWeight.semibold,
  } as TextStyle,

  /** Bold weight override */
  bold: {
    fontWeight: Tokens.fontWeight.bold,
  } as TextStyle,

  // ==================== ALIGNMENT VARIANTS ====================

  /** Center text alignment */
  center: {
    textAlign: 'center',
  } as TextStyle,

  /** Left text alignment */
  left: {
    textAlign: 'left',
  } as TextStyle,

  /** Right text alignment */
  right: {
    textAlign: 'right',
  } as TextStyle,
} as const;

/**
 * Utility function to combine text styles
 * Usage: <Text style={combineTextStyles(Typography.h2, Typography.accent)}>Title</Text>
 */
export function combineTextStyles(...styles: TextStyle[]): TextStyle {
  return Object.assign({}, ...styles);
}
