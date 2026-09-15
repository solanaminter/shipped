import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, type } from '../theme';

/** Shown whenever billing runs in simulated mode — honesty for judges. */
export function DevBadge({ mode }: { mode: 'revenuecat' | 'dev' }) {
  if (mode === 'revenuecat') return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>DEV MODE · simulated purchase — wire RevenueCat keys for live billing</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.warnSoft,
    borderColor: colors.warn,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  text: { ...type.caption, color: colors.warn, textAlign: 'center' },
});
