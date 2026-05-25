import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  KeyboardTypeOptions,
} from 'react-native';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export type InputVariant = 'default' | 'workout';

export interface InputProps {
  /** Input value */
  value: string;
  /** Change handler */
  onChangeText: (text: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Keyboard type */
  keyboardType?: KeyboardTypeOptions;
  /** Multiline input */
  multiline?: boolean;
  /** Number of lines (for multiline) */
  numberOfLines?: number;
  /** Autocapitalize setting */
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  /** Auto-correct */
  autoCorrect?: boolean;
  /** Secure text entry (password) */
  secureTextEntry?: boolean;
  /** Visual variant */
  variant?: InputVariant;
  /** Custom container style */
  style?: ViewStyle;
  /** Custom input style */
  inputStyle?: TextStyle;
}

/**
 * Input Component
 * Text and number input with label and error states
 *
 * Usage:
 * ```tsx
 * <Input
 *   label="Exercise Name"
 *   value={name}
 *   onChangeText={setName}
 *   placeholder="e.g., Bench Press"
 * />
 *
 * <Input
 *   label="Weight (kg)"
 *   value={weight}
 *   onChangeText={setWeight}
 *   keyboardType="numeric"
 *   variant="workout"
 * />
 * ```
 */
export function Input({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  disabled = false,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  secureTextEntry = false,
  variant = 'default',
  style,
  inputStyle,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          styles[variant],
          isFocused && styles.focused,
          error && styles.error,
          disabled && styles.disabled,
          multiline && styles.multiline,
          inputStyle,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Tokens.text.disabled}
        editable={!disabled}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? numberOfLines : 1}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        secureTextEntry={secureTextEntry}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardAppearance="dark"
      />
      {error && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // ==================== CONTAINER ====================
  container: {
    width: '100%',
  },

  // ==================== LABEL ====================
  label: {
    ...Typography.label,
    marginBottom: Tokens.spacing.sm,
  },

  // ==================== INPUT ====================
  input: {
    ...Typography.body,
    backgroundColor: Tokens.bg.elevated1,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.lg,
    paddingVertical: Tokens.spacing.md,
    minHeight: Tokens.layout.touchTargetGeneral,
    color: Tokens.text.primary,
  },

  // ==================== VARIANTS ====================

  /** Default input */
  default: {
    fontSize: Tokens.fontSize.body,
    textAlign: 'left',
  },

  /** Workout input (large, centered, for logging weights/reps) */
  workout: {
    fontSize: 24,
    fontWeight: Tokens.fontWeight.semibold,
    textAlign: 'center',
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 2,
    borderRadius: Tokens.radius.md,
    paddingVertical: Tokens.spacing.lg,
    minHeight: 64,
    width: 80,
  },

  // ==================== STATES ====================

  /** Focused state (purple border with glow) */
  focused: {
    borderColor: Tokens.accent.primary,
    borderWidth: 2,
  },

  /** Error state (red border) */
  error: {
    borderColor: Tokens.status.error,
    borderWidth: 2,
  },

  /** Disabled state */
  disabled: {
    backgroundColor: Tokens.bg.elevated3,
    color: Tokens.text.disabled,
    opacity: Tokens.opacity.disabled,
  },

  /** Multiline variant */
  multiline: {
    minHeight: 100,
    paddingTop: Tokens.spacing.md,
    textAlignVertical: 'top',
  },

  // ==================== ERROR TEXT ====================
  errorText: {
    ...Typography.caption,
    color: Tokens.status.error,
    marginTop: Tokens.spacing.xs,
  },
});
