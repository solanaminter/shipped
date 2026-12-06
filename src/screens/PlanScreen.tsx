import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius, blockColors, blockLabels } from '../theme';
import { useStore, useIsPro, todayKey } from '../state/store';
import { planDay, PlanBlock } from '../engine/planner';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';

const BlockCard = React.memo(function BlockCard({ block }: { block: PlanBlock }) {
  const color = blockColors[block.kind] ?? colors.primary;
  return (
    <View style={styles.blockRow}>
      <View style={styles.timeCol}>
        <Text style={[type.smallBold, { color: colors.text }]}>{block.start}</Text>
        <Text style={[type.caption, { color: colors.faint }]}>{block.minutes}m</Text>
      </View>
      <View style={[styles.rail, { backgroundColor: color }]} />
      <View style={styles.blockBody}>
        <Text style={[type.caption, { color }]}>{blockLabels[block.kind]?.toUpperCase()}</Text>
        <Text style={[type.bodyBold, { color: colors.text }]}>{block.title}</Text>
      </View>
    </View>
  );
});

export function PlanScreen({ navigation, route }: { navigation: any; route: any }) {
  const date: string = route?.params?.date ?? todayKey();
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const isPro = useIsPro();

  const plan = useMemo(
    () =>
      planDay(tasks, date, {
        dayStartHour: settings.dayStartHour,
        dayEndHour: settings.dayEndHour,
        focusBlockMin: settings.focusMin,
        breakMin: settings.breakMin,
      }),
    [tasks, date, settings],
  );

  const { focusMin, focusBlocks } = useMemo(() => {
    let mins = 0;
    let count = 0;
    for (let i = 0; i < plan.blocks.length; i++) {
      const b = plan.blocks[i];
      if (b.kind === 'focus') {
        mins += b.minutes;
        count += 1;
      }
    }
    return { focusMin: mins, focusBlocks: count };
  }, [plan.blocks]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[type.h1, { color: colors.text }]}>⚡ Your AI day plan</Text>
        <Text style={[type.body, { color: colors.muted, marginTop: 4, marginBottom: spacing.md }]}>
          {plan.summary}
        </Text>

        <Card style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <View>
              <Text style={[type.stat, { color: colors.text }]}>{plan.score}</Text>
              <Text style={[type.caption, { color: colors.muted }]}>plan score</Text>
            </View>
            <View>
              <Text style={[type.stat, { color: colors.text }]}>{Math.floor(focusMin / 60)}h {focusMin % 60}m</Text>
              <Text style={[type.caption, { color: colors.muted }]}>focused work</Text>
            </View>
            <View>
              <Text style={[type.stat, { color: colors.text }]}>{focusBlocks}</Text>
              <Text style={[type.caption, { color: colors.muted }]}>focus blocks</Text>
            </View>
          </View>
        </Card>

        {plan.blocks.map((b) => (
          <BlockCard key={b.id} block={b} />
        ))}

        {plan.unscheduled.length > 0 && (
          <Card style={{ marginTop: spacing.md, borderColor: colors.warn }}>
            <Text style={[type.bodyBold, { color: colors.warn, marginBottom: spacing.xs }]}>
              ⏳ Couldn't fit today ({plan.unscheduled.length})
            </Text>
            {plan.unscheduled.map((t) => (
              <Text key={t.id} style={[type.small, { color: colors.muted, marginTop: 2 }]}>
                · {t.title} ({t.estimateMin}m)
              </Text>
            ))}
            {!isPro && (
              <PrimaryButton
                title="Unlock Pro re-plans"
                small
                onPress={() => navigation.navigate('Paywall', { reason: 'plan-limit' })}
                style={{ marginTop: spacing.sm }}
              />
            )}
          </Card>
        )}

        <PrimaryButton
          title="▶ Start first focus block"
          // Focus lives inside the Main tabs — address it through the parent.
          onPress={() => navigation.navigate('Main' as never, { screen: 'Focus' } as never)}
          style={{ marginTop: spacing.lg }}
        />
        <PrimaryButton title="Back to today" variant="ghost" onPress={() => navigation.goBack()} style={{ marginTop: spacing.sm }} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  scoreCard: { marginBottom: spacing.md },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between' },
  blockRow: { flexDirection: 'row', marginBottom: spacing.sm, alignItems: 'stretch' },
  timeCol: { width: 56, paddingTop: 2 },
  rail: { width: 4, borderRadius: 2, marginHorizontal: spacing.sm },
  blockBody: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
