import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  /** Button label text */
  title: string;
  /** Click handler */
  onPress: () => void;
  /** Visual variant */
  variant?: ButtonVariant;
  /** Size variant */
  size?: ButtonSize;
  /** Disabled state */
  disabled?: boolean;
  /** Loading state (shows spinner) */
  loading?: boolean;
  /** Full width button */
  fullWidth?: boolean;
  /** Custom style override */
  style?: ViewStyle;
  /** Custom text style override */
  textStyle?: TextStyle;
}

/**
 * Button Component
 * Implements design system button styles with variants
 *
 * Usage:
 * ```tsx
 * <Button title="Start Workout" onPress={handleStart} variant="primary" />
 * <Button title="Cancel" onPress={handleCancel} variant="secondary" />
 * <Button title="Skip" onPress={handleSkip} variant="ghost" />
 * ```
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        styles[size],
        styles[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? Tokens.text.primary : Tokens.accent.primary}
        />
      ) : (
        <Text
          style={[
            styles.text,
            styles[`${variant}Text` as keyof typeof styles],
            styles[`${size}Text` as keyof typeof styles],
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ==================== BASE ====================
  base: {
    borderRadius: Tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  // ==================== SIZES ====================
  small: {
    height: 40,
    paddingHorizontal: Tokens.spacing.lg,
  },
  smallText: {
    fontSize: Tokens.fontSize.bodySmall,
  },

  medium: {
    height: Tokens.layout.touchTargetGeneral,
    paddingHorizontal: Tokens.spacing.xl,
    minHeight: Tokens.layout.touchTargetGeneral,
  },
  mediumText: {
    ...Typography.button,
  },

  large: {
    height: Tokens.layout.touchTarget,
    paddingHorizontal: Tokens.spacing.xxl,
    minHeight: Tokens.layout.touchTarget,
  },
  largeText: {
    fontSize: Tokens.fontSize.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // ==================== VARIANTS ====================

  // Primary (filled purple)
  primary: {
    backgroundColor: Tokens.accent.primary,
  },
  primaryText: {
    color: Tokens.text.primary,
    fontWeight: Tokens.fontWeight.medium,
  },

  // Secondary (outlined purple)
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Tokens.accent.primary,
  },
  secondaryText: {
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.medium,
  },

  // Ghost (text only)
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.medium,
    textDecorationLine: 'underline',
  },

  // Destructive (red)
  destructive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Tokens.status.error,
  },
  destructiveText: {
    color: Tokens.status.error,
    fontWeight: Tokens.fontWeight.medium,
  },

  // ==================== STATES ====================
  disabled: {
    backgroundColor: Tokens.bg.elevated3,
    borderColor: Tokens.bg.elevated3,
    opacity: Tokens.opacity.disabled,
  },

  fullWidth: {
    width: '100%',
  },

  // ==================== TEXT ====================
  text: {
    ...Typography.button,
    textAlign: 'center',
  },
});
