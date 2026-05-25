import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { Tokens } from '@/constants/Tokens';

export type CardVariant = 'default' | 'elevated' | 'bordered';

export interface CardProps {
  /** Card content */
  children: React.ReactNode;
  /** Visual variant */
  variant?: CardVariant;
  /** Make card tappable */
  onPress?: () => void;
  /** Active/selected state */
  active?: boolean;
  /** Custom style override */
  style?: ViewStyle;
}

/**
 * Card Component
 * Implements design system card styles
 *
 * Usage:
 * ```tsx
 * <Card variant="default">
 *   <Text>Card content</Text>
 * </Card>
 *
 * <Card onPress={handlePress}>
 *   <Text>Tappable card</Text>
 * </Card>
 *
 * <Card active>
 *   <Text>Active card</Text>
 * </Card>
 * ```
 */
export function Card({
  children,
  variant = 'default',
  onPress,
  active = false,
  style,
}: CardProps) {
  const cardStyles = [
    styles.base,
    styles[variant],
    active && styles.active,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyles}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  // ==================== BASE ====================
  base: {
    borderRadius: Tokens.radius.md,
    padding: Tokens.spacing.lg,
  },

  // ==================== VARIANTS ====================

  /** Default card (elevated background, subtle border) */
  default: {
    backgroundColor: Tokens.bg.elevated1,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
  },

  /** Elevated card (higher z-index, elevated background) */
  elevated: {
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
  },

  /** Bordered card (transparent, only border) */
  bordered: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
  },

  // ==================== STATES ====================

  /** Active/selected state (purple border, elevated background) */
  active: {
    borderWidth: 2,
    borderColor: Tokens.accent.primary,
    backgroundColor: Tokens.bg.elevated2,
  },
});
