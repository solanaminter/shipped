import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, spacing, type } from '../theme';
import { WeekStats } from '../engine/stats';

/**
 * The shareable weekly review card — the growth loop.
 * Rendered off-screen at a fixed size for capture; also previewed in Stats.
 */
export const ShareCard = forwardRef<View, { stats: WeekStats; pro: boolean; streak: number }>(
  function ShareCard({ stats, pro, streak }, ref) {
    return (
      <View ref={ref} collapsable={false} style={styles.capture}>
        <LinearGradient
          colors={['#2A1747', '#12081F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <Text style={styles.brand}>🚀 SHIPPED</Text>
          <Text style={styles.headline}>My week in focus</Text>
          <View style={styles.grid}>
            <View style={styles.cell}>
              <Text style={styles.number}>{stats.tasksDone}</Text>
              <Text style={styles.label}>tasks shipped</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.number}>{stats.focusHours}</Text>
              <Text style={styles.label}>deep focus</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.number}>{stats.completeDays}/7</Text>
              <Text style={styles.label}>ritual days</Text>
            </View>
            <View style={styles.cell}>
              <Text style={styles.number}>🔥{streak}</Text>
              <Text style={styles.label}>day streak</Text>
            </View>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${stats.completionRate}%` }]} />
          </View>
          <Text style={styles.cta}>Plan your day in 30 seconds — get Shipped</Text>
          {!pro && <Text style={styles.watermark}>made with Shipped (free)</Text>}
        </LinearGradient>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  capture: { width: 340 },
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  brand: { ...type.caption, color: colors.primary, letterSpacing: 3 },
  headline: { ...type.h1, color: colors.text, marginTop: spacing.xs, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  cell: {
    width: '50%',
    padding: spacing.xs,
  },
  number: { ...type.stat, color: colors.text },
  label: { ...type.small, color: colors.muted, marginTop: 2 },
  bar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.line,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 5 },
  cta: { ...type.smallBold, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  watermark: { ...type.caption, color: colors.faint, marginTop: spacing.xs, textAlign: 'center' },
});
