import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing, type } from '../theme';
import { Task } from '../state/store';

const PRIORITY_DOT: Record<string, string> = {
  high: colors.accent,
  medium: colors.warn,
  low: colors.success,
};

const ENERGY_LABEL: Record<string, string> = {
  high: '⚡ high energy',
  medium: '🔋 medium',
  low: '🍃 light',
};

export const TaskRow = React.memo(function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={[styles.row, task.done && styles.done]}>
      <Pressable
        onPress={onToggle}
        style={[styles.checkbox, task.done && styles.checkboxDone]}
        accessibilityRole="checkbox"
      >
        {task.done && <Text style={styles.check}>✓</Text>}
      </Pressable>
      <Pressable onPress={onToggle} style={styles.main}>
        <Text style={[styles.title, task.done && styles.titleDone]} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          <View style={[styles.dot, { backgroundColor: PRIORITY_DOT[task.priority] }]} />
          <Text style={styles.metaText}>{task.priority}</Text>
          <Text style={styles.metaText}>· {ENERGY_LABEL[task.energy]}</Text>
          <Text style={styles.metaText}>· {task.estimateMin}m</Text>
        </View>
      </Pressable>
      <Pressable onPress={onDelete} hitSlop={10} style={styles.delete}>
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  done: { opacity: 0.55 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  check: { color: colors.white, fontWeight: '800' },
  main: { flex: 1 },
  title: { ...type.bodyBold, color: colors.text },
  titleDone: { textDecorationLine: 'line-through', color: colors.muted },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, flexWrap: 'wrap' },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  metaText: { ...type.caption, color: colors.muted, fontWeight: '400' },
  delete: { padding: spacing.xs },
  deleteText: { color: colors.faint, fontSize: 14 },
});
