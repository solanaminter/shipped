import React, { useMemo, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type } from '../theme';
import { useStore, useIsPro, todayKey } from '../state/store';
import { summarizeWeek } from '../engine/stats';
import { currentStreak } from '../engine/streaks';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { ShareCard } from '../components/ShareCard';
import { shareWeeklyCard } from '../services/share';
import { analytics } from '../services/analytics';

export function StatsScreen({ navigation }: { navigation: any }) {
  const dayRecords = useStore((s) => s.dayRecords);
  const isPro = useIsPro();
  const cardRef = useRef<View>(null);

  const today = todayKey();
  const { stats, streak } = useMemo(() => {
    const records = Object.values(dayRecords);
    return {
      stats: summarizeWeek(records, today),
      streak: currentStreak(records, today),
    };
  }, [dayRecords, today]);

  const handleShare = async () => {
    analytics.track('share_card_opened', {});
    const ok = await shareWeeklyCard(cardRef, stats.shareText);
    if (!ok) Alert.alert('Share failed', 'Please try again.');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[type.h1, { color: colors.text }]}>📊 Your week</Text>
        <Text style={[type.body, { color: colors.muted, marginBottom: spacing.md }]}>
          Week of {stats.weekStart} · {stats.completionRate}% ritual completion
        </Text>

        <View style={styles.grid}>
          {[
            { v: `${stats.tasksDone}`, l: 'tasks shipped' },
            { v: stats.focusHours, l: 'deep focus' },
            { v: `${stats.completeDays}/7`, l: 'ritual days' },
            { v: stats.avgRating ? `${stats.avgRating}/5` : '—', l: 'avg rating' },
          ].map((s) => (
            <Card key={s.l} style={styles.cell}>
              <Text style={[type.stat, { color: colors.text }]}>{s.v}</Text>
              <Text style={[type.small, { color: colors.muted }]}>{s.l}</Text>
            </Card>
          ))}
        </View>

        <Text style={[type.h3, styles.section]}>Share your week 🚀</Text>
        <Text style={[type.small, { color: colors.muted, marginBottom: spacing.sm }]}>
          Your weekly card is the growth loop — post it, challenge a friend, grow the streak together.
        </Text>
        <View style={styles.cardPreview}>
          <ShareCard ref={cardRef} stats={stats} pro={isPro} streak={streak} />
        </View>
        <PrimaryButton title="📤 Share my week" onPress={handleShare} style={{ marginTop: spacing.md }} />
        {!isPro && (
          <PrimaryButton
            title="Remove watermark with Pro"
            variant="ghost"
            small
            onPress={() => navigation.navigate('Paywall', { reason: 'watermark' })}
            style={{ marginTop: spacing.sm }}
          />
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: { width: '48%', flexGrow: 1 },
  section: { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
  cardPreview: { alignItems: 'center' },
});
