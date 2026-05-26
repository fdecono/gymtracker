/**
 * Muscle group constants for exercise categorization
 * Matches v2 design spec exactly
 */

export const MUSCLE_GROUPS = [
  'Shoulders',
  'Chest',
  'Back',
  'Legs',
  'Core',
  'Arms',
  'Full body',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/**
 * Emoji mapping for muscle groups (visual badges)
 */
export const MUSCLE_GROUP_EMOJI: Record<MuscleGroup, string> = {
  Shoulders: '🏋️',
  Chest: '💪',
  Back: '🦾',
  Legs: '🦵',
  Core: '🔥',
  Arms: '💪',
  'Full body': '🏆',
};
