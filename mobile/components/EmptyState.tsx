import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Card } from './Card';
import { Button } from './Button';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Empty State Component
 * Displays a friendly message when no data is available
 */

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  icon,
  style,
}: EmptyStateProps) {
  return (
    <Card style={StyleSheet.flatten([styles.container, style])}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          style={styles.button}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Tokens.spacing.xxl,
    paddingHorizontal: Tokens.spacing.xl,
  },
  icon: {
    fontSize: 48,
    marginBottom: Tokens.spacing.lg,
    opacity: 0.5,
  },
  title: {
    ...Typography.h3,
    textAlign: 'center',
    marginBottom: Tokens.spacing.sm,
    color: Tokens.text.primary,
  },
  message: {
    ...Typography.body,
    textAlign: 'center',
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.lg,
  },
  button: {
    marginTop: Tokens.spacing.md,
    minWidth: 200,
  },
});
