import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius } from '../theme';
import { useStore, todayKey } from '../state/store';
import { currentStreak, longestStreak, isCompleteDay } from '../engine/streaks';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { ProgressRing } from '../components/ProgressRing';
import { analytics } from '../services/analytics';

const RATINGS = [
  { v: 1, e: '😞' },
  { v: 2, e: '😐' },
  { v: 3, e: '🙂' },
  { v: 4, e: '😄' },
  { v: 5, e: '🤩' },
];

export function RitualScreen() {
  const intentions = useStore((s) => s.intentions);
  const setIntentions = useStore((s) => s.setIntentions);
  const dayRecords = useStore((s) => s.dayRecords);
  const setRating = useStore((s) => s.setRating);

  const today = todayKey();
  const rec = dayRecords[today];
  const { streak, longest } = useMemo(() => {
    const records = Object.values(dayRecords);
    return {
      streak: currentStreak(records, today),
      longest: longestStreak(records),
    };
  }, [dayRecords, today]);
  const complete = rec ? isCompleteDay(rec) : false;

  const [draft, setDraft] = useState(intentions.join('\n'));

  const saveIntentions = () => {
    const items = draft.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    setIntentions(items);
    analytics.track('checkin_saved', { count: items.length });
  };

  const weekDots = useMemo(() => {
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const out: Array<{ date: string; done: boolean; isToday: boolean; label: string }> = [];
    const d = new Date(`${today}T12:00:00`);
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(d);
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      const r = dayRecords[key];
      out.push({
        date: key,
        done: r ? isCompleteDay(r) : false,
        isToday: key === today,
        label: dayLabels[dt.getDay()],
      });
    }
    return out;
  }, [dayRecords, today]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[type.h1, { color: colors.text }]}>🔥 Daily ritual</Text>
        <Text style={[type.body, { color: colors.muted, marginBottom: spacing.md }]}>
          Plan in the morning. Review at night. Protect the streak.
        </Text>

        <Card style={styles.streakCard}>
          <View style={styles.streakRow}>
            <ProgressRing progress={Math.min(1, streak / 30)} size={110} label={`${streak}`} sublabel="day streak" />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[type.h3, { color: colors.text }]}>Longest: {longest} days</Text>
              <Text style={[type.small, { color: colors.muted, marginTop: 4 }]}>
                {complete ? '✅ Today’s ritual is complete. Proud of you.' : '⏳ Complete today: generate a plan + finish 1 task or 10 focus minutes.'}
              </Text>
            </View>
          </View>
          <View style={styles.dots}>
            {weekDots.map((w) => (
              <View key={w.date} style={styles.dotCol}>
                <View
                  style={[
                    styles.dot,
                    w.done && styles.dotDone,
                    w.isToday && styles.dotToday,
                  ]}
                >
                  {w.done && <Text style={styles.dotCheck}>✓</Text>}
                </View>
                <Text style={[type.caption, { color: colors.faint }]}>
                  {w.label}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        <Text style={[type.h3, styles.section]}>☀️ Morning check-in — top 3 intentions</Text>
        <Card>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={'One per line, max 3\n\ne.g. Ship the demo script'}
            placeholderTextColor={colors.faint}
            multiline
            numberOfLines={4}
            style={[type.body, styles.textArea]}
          />
          <PrimaryButton title="Save intentions" small onPress={saveIntentions} style={{ marginTop: spacing.sm }} />
        </Card>

        <Text style={[type.h3, styles.section]}>🌙 Evening review — rate your day</Text>
        <Card>
          <View style={styles.ratings}>
            {RATINGS.map((r) => (
              <Pressable
                key={r.v}
                onPress={() => {
                  setRating(today, r.v);
                  analytics.track('review_saved', { rating: r.v });
                }}
                style={[styles.rating, rec?.rating === r.v && styles.ratingActive]}
              >
                <Text style={{ fontSize: 30 }}>{r.e}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[type.small, { color: colors.muted, textAlign: 'center', marginTop: spacing.sm }]}>
            {rec?.rating ? `Tonight: ${rec.rating}/5 — logged ✨` : 'How did today go? Tap to log.'}
          </Text>
        </Card>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  streakCard: { marginBottom: spacing.md },
  streakRow: { flexDirection: 'row', alignItems: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  dotCol: { alignItems: 'center', gap: 4 },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep },
  dotToday: { borderColor: colors.warn, borderWidth: 2 },
  dotCheck: { color: colors.white, fontWeight: '800' },
  section: { color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  textArea: { color: colors.text, minHeight: 90, textAlignVertical: 'top' },
  ratings: { flexDirection: 'row', justifyContent: 'space-between' },
  rating: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  ratingActive: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.primarySoft },
});
