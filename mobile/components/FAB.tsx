import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Tokens } from '@/constants/Tokens';

/**
 * Floating Action Button (FAB)
 * Primary creation action for mobile screens
 */

interface FABProps {
  icon?: string;
  label?: string;
  onPress: () => void;
  style?: ViewStyle;
}

export function FAB({ icon = '+', label, onPress, style }: FABProps) {
  return (
    <TouchableOpacity
      style={[styles.fab, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.fabIcon}>{icon}</Text>
      {label && <Text style={styles.fabLabel}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight + 16,
    right: Tokens.layout.pageHorizontal,
    backgroundColor: Tokens.accent.primary,
    borderRadius: 28,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '600' as any,
    lineHeight: 28,
  },
  fabLabel: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '500' as any,
    marginTop: 2,
  },
});
