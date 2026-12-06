import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Vibration } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius } from '../theme';
import { useStore, todayKey } from '../state/store';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { ProgressRing } from '../components/ProgressRing';
import { analytics } from '../services/analytics';

const PRESETS = [25, 50, 90];

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusScreen({ navigation }: { navigation: any }) {
  const tasks = useStore((s) => s.tasks);
  const logFocus = useStore((s) => s.logFocus);
  const settings = useStore((s) => s.settings);

  const [preset, setPreset] = useState(settings.focusMin);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(preset * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    setRemaining(preset * 60);
    elapsed.current = 0;
    setDone(false);
  }, [preset]);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const start = () => {
    analytics.track('focus_started', { minutes: preset, taskId });
    setRunning(true);
    setDone(false);
    timer.current = setInterval(() => {
      setRemaining((r) => {
        elapsed.current += 1;
        if (r <= 1) {
          if (timer.current) clearInterval(timer.current);
          setRunning(false);
          setDone(true);
          Vibration.vibrate([0, 200, 100, 200]);
          const mins = Math.round(elapsed.current / 60);
          logFocus(todayKey(), Math.max(1, mins));
          analytics.track('focus_completed', { minutes: mins });
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const pause = () => {
    if (timer.current) clearInterval(timer.current);
    setRunning(false);
  };

  const reset = () => {
    pause();
    setRemaining(preset * 60);
    elapsed.current = 0;
    setDone(false);
  };

  const active = useMemo(() => tasks.filter((t) => !t.done), [tasks]);
  const progress = 1 - remaining / (preset * 60);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.body}>
        <Text style={[type.h1, { color: colors.text, textAlign: 'center' }]}>🎯 Focus</Text>
        <Text style={[type.body, { color: colors.muted, textAlign: 'center', marginBottom: spacing.lg }]}>
          One task. One timer. Ship it.
        </Text>

        <View style={styles.presets}>
          {PRESETS.map((p) => (
            <Pressable
              key={p}
              onPress={() => !running && setPreset(p)}
              style={[styles.preset, preset === p && styles.presetActive]}
            >
              <Text style={[type.smallBold, { color: preset === p ? colors.white : colors.muted }]}>{p}m</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.ringWrap}>
          <ProgressRing progress={progress} size={200} label={done ? 'Done!' : fmt(remaining)} sublabel={done ? 'session complete 🎉' : running ? 'focusing…' : 'ready'} />
        </View>

        {active.length > 0 && (
          <Card style={{ width: '100%', marginBottom: spacing.md }}>
            <Text style={[type.smallBold, { color: colors.muted, marginBottom: spacing.xs }]}>Focusing on</Text>
            <View style={styles.taskPick}>
              {active.slice(0, 4).map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setTaskId(t.id)}
                  style={[styles.taskChip, taskId === t.id && styles.taskChipActive]}
                >
                  <Text numberOfLines={1} style={[type.small, { color: taskId === t.id ? colors.white : colors.muted }]}>
                    {t.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>
        )}

        <View style={styles.controls}>
          {!running ? (
            <PrimaryButton title={done ? '↻ Focus again' : elapsed.current > 0 ? '▶ Resume' : '▶ Start focus'} onPress={done ? reset : start} />
          ) : (
            <PrimaryButton title="⏸ Pause" variant="accent" onPress={pause} />
          )}
          {(elapsed.current > 0 || done) && !running && (
            <PrimaryButton title="Reset" variant="ghost" onPress={reset} small style={{ marginTop: spacing.sm }} />
          )}
        </View>

        <Pressable onPress={() => navigation.navigate('Ritual')} style={styles.link}>
          <Text style={[type.smallBold, { color: colors.primary }]}>View your streak →</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, padding: spacing.md, alignItems: 'center', justifyContent: 'center' },
  presets: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  preset: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  presetActive: { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep },
  ringWrap: { marginBottom: spacing.lg },
  taskPick: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  taskChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.line,
    maxWidth: '48%',
  },
  taskChipActive: { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep },
  controls: { width: '100%', marginTop: spacing.sm },
  link: { marginTop: spacing.lg, padding: spacing.sm },
});
