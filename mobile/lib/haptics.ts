import * as Haptics from 'expo-haptics';

/**
 * Haptic Feedback Utilities
 * Provides consistent haptic feedback across the app
 */

/**
 * Light haptic feedback for general interactions
 * Use for: Button taps, toggles, selections
 */
export const lightHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

/**
 * Medium haptic feedback for important actions
 * Use for: Completing a set, saving data, confirming actions
 */
export const mediumHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
};

/**
 * Heavy haptic feedback for significant events
 * Use for: Completing a workout, achieving a PR
 */
export const heavyHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
};

/**
 * Success haptic pattern
 * Use for: PR achievements, workout completion
 */
export const successHaptic = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

/**
 * Warning haptic pattern
 * Use for: Warnings, caution messages
 */
export const warningHaptic = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
};

/**
 * Error haptic pattern
 * Use for: Errors, failed operations, destructive actions
 */
export const errorHaptic = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
};

/**
 * Selection changed haptic
 * Use for: Picker selections, tab changes
 */
export const selectionHaptic = () => {
  Haptics.selectionAsync();
};
