/**
 * GymTracker Color Palette
 * Dark mode only - using tokens from Tokens.ts
 */

import { Tokens } from './Tokens';

/**
 * Theme colors for GymTracker
 * Since we're dark mode only, we export a single theme
 */
export const Colors = {
  /** Primary text color */
  text: Tokens.text.primary,
  /** Page background color */
  background: Tokens.bg.base,
  /** Primary tint (purple accent) */
  tint: Tokens.accent.primary,
  /** Default tab icon color */
  tabIconDefault: Tokens.text.tertiary,
  /** Selected tab icon color */
  tabIconSelected: Tokens.accent.primary,
  /** Card background */
  card: Tokens.bg.elevated1,
  /** Border color */
  border: Tokens.border.subtle,
  /** Notification badge */
  notification: Tokens.status.error,
} as const;

export default Colors;
