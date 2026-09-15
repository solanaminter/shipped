import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type } from '../theme';
import { PrimaryButton } from '../components/PrimaryButton';
import { useStore } from '../state/store';
import { analytics } from '../services/analytics';
import { requestReminderPermission, scheduleDailyReminders } from '../services/notifications';

const SLIDES = [
  {
    emoji: '📋',
    title: 'Your to-do list is not a plan',
    body: 'A list tells you what. Shipped tells you when — an AI day plan tuned to your energy, in 30 seconds.',
  },
  {
    emoji: '⚡',
    title: 'Deep work first, admin after lunch',
    body: 'Shipped schedules high-energy work in your morning peak and protects your focus with smart breaks.',
  },
  {
    emoji: '🔥',
    title: 'Protect the streak',
    body: 'One daily ritual: plan in the morning, review at night. Share your week and watch the streak grow.',
  },
];

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const loadSampleDay = useStore((s) => s.loadSampleDay);
  const dayStartHour = useStore((s) => s.settings.dayStartHour);

  const finish = async (withSample: boolean) => {
    if (withSample) {
      loadSampleDay();
      analytics.track('sample_day_loaded', {});
    }
    const granted = await requestReminderPermission();
    if (granted) await scheduleDailyReminders(dayStartHour);
    completeOnboarding();
    analytics.track('onboarding_completed', { withSample, reminders: granted });
    onDone();
  };

  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
      <View style={styles.slide}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
        <Text style={[type.hero, styles.title]}>{slide.title}</Text>
        <Text style={[type.body, styles.body]}>{slide.body}</Text>
      </View>
      <View style={styles.footer}>
        {!last ? (
          <PrimaryButton title="Continue" onPress={() => setIndex(index + 1)} />
        ) : (
          <>
            <PrimaryButton title="🚀 Try with a sample day" onPress={() => finish(true)} />
            <Pressable onPress={() => finish(false)} style={styles.skip}>
              <Text style={[type.bodyBold, { color: colors.primary }]}>Start fresh instead</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.primary, width: 24 },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md },
  emoji: { fontSize: 84, marginBottom: spacing.lg },
  title: { color: colors.text, textAlign: 'center', marginBottom: spacing.md },
  body: { color: colors.muted, textAlign: 'center' },
  footer: { gap: spacing.sm, marginBottom: spacing.md },
  skip: { alignItems: 'center', padding: spacing.sm },
});
