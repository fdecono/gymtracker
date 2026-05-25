import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tokens } from '@/constants/Tokens';

export type SectionKind = 'warmup' | 'power' | 'main' | 'aux';

export interface SectionPillProps {
  /** Section kind */
  kind: SectionKind;
  /** Section name (e.g., "Entrada", "Principal") */
  name: string;
}

/**
 * Section emoji mapping (from design spec)
 * Used in coach messages and mirrored in UI
 */
const SECTION_EMOJI: Record<SectionKind, string> = {
  warmup: '🔥',
  power: '⚡',
  main: '🏋️',
  aux: '➕',
};

/**
 * SectionPill Component
 * Small pill badge showing section emoji + name
 * Used in workout cards on Home screen
 *
 * Design spec: #2C2C2E bg, 999 radius, 11px text
 *
 * Usage:
 * ```tsx
 * <SectionPill kind="warmup" name="Entrada" />
 * <SectionPill kind="main" name="Principal" />
 * ```
 */
export function SectionPill({ kind, name }: SectionPillProps) {
  const emoji = SECTION_EMOJI[kind];

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {emoji} {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Tokens.bg.elevated3, // #2C2C2E
    borderRadius: Tokens.radius.pill, // 9999
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start', // Don't stretch
  },
  text: {
    fontSize: 11,
    fontWeight: Tokens.fontWeight.regular,
    color: Tokens.text.tertiary,
    letterSpacing: 0,
  },
});
