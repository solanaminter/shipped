import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius } from '../theme';
import { useStore, useIsPro, todayKey } from '../state/store';
import { TaskRow } from '../components/TaskRow';
import { ProgressRing } from '../components/ProgressRing';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { planDay, canGeneratePlan, canAddTask, FREE_PLANS_PER_DAY, FREE_TASK_LIMIT } from '../engine/planner';
import { currentStreak, streakMilestone } from '../engine/streaks';
import { analytics } from '../services/analytics';
import { oneSignal } from '../services/onesignal';
import { Priority, Energy } from '../engine/planner';

export function TodayScreen({ navigation }: { navigation: any }) {
  const tasks = useStore((s) => s.tasks);
  const toggleTask = useStore((s) => s.toggleTask);
  const removeTask = useStore((s) => s.removeTask);
  const addTask = useStore((s) => s.addTask);
  const intentions = useStore((s) => s.intentions);
  const dayRecords = useStore((s) => s.dayRecords);
  const plansToday = useStore((s) => s.plansToday);
  const settings = useStore((s) => s.settings);
  const isPro = useIsPro();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [energy, setEnergy] = useState<Energy>('medium');
  const [estimate, setEstimate] = useState('30');

  const today = todayKey();
  const { active, doneTasks } = useMemo(() => {
    const a: typeof tasks = [];
    const d: typeof tasks = [];
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].done) d.push(tasks[i]);
      else a.push(tasks[i]);
    }
    return { active: a, doneTasks: d };
  }, [tasks]);
  const doneCount = doneTasks.length;
  const progress = tasks.length === 0 ? 0 : doneCount / tasks.length;
  const streak = useMemo(() => currentStreak(Object.values(dayRecords), today), [dayRecords, today]);
  const plansUsed = plansToday[today] ?? 0;

  const milestone = streakMilestone(streak);

  const handlePlan = () => {
    if (!canGeneratePlan(plansUsed, isPro)) {
      analytics.track('plan_limit_hit', { plansUsed });
      navigation.navigate('Paywall', { reason: 'plan-limit' });
      return;
    }
    const preview = planDay(tasks, today, {
      dayStartHour: settings.dayStartHour,
      dayEndHour: settings.dayEndHour,
      focusBlockMin: settings.focusMin,
      breakMin: settings.breakMin,
    });
    analytics.track('plan_generated', { tasks: tasks.length, score: preview.score });
    useStore.getState().recordPlan(today);
    oneSignal.setStreakTag(streak);
    navigation.navigate('PlanResult', { date: today });
  };

  const handleAdd = () => {
    if (!title.trim()) return;
    if (!canAddTask(active.length, isPro)) {
      setSheetOpen(false);
      navigation.navigate('Paywall', { reason: 'task-limit' });
      return;
    }
    addTask({
      title: title.trim(),
      priority,
      energy,
      estimateMin: parseInt(estimate, 10) || 30,
    });
    analytics.track('task_added', { priority, energy });
    setTitle('');
    setSheetOpen(false);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={[type.h1, { color: colors.text }]}>{greeting} ☀️</Text>
            <Text style={[type.body, { color: colors.muted }]}>
              {streak > 0 ? `🔥 ${streak}-day streak — keep shipping` : 'Plan your day in 30 seconds'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable onPress={() => navigation.navigate('Settings')} style={styles.proPill}>
              <Text style={{ fontSize: 16 }}>⚙️</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Paywall')} style={styles.proPill}>
              <Text style={[type.smallBold, { color: isPro ? colors.success : colors.warn }]}>
                {isPro ? '★ PRO' : '★ Go Pro'}
              </Text>
            </Pressable>
          </View>
        </View>

        {!!milestone && (
          <Card style={[styles.milestone, { borderColor: colors.warn }]}>
            <Text style={[type.bodyBold, { color: colors.warn }]}>{milestone}</Text>
          </Card>
        )}

        <View style={styles.ringRow}>
          <ProgressRing progress={progress} label={`${doneCount}/${tasks.length}`} sublabel="tasks done" />
          <View style={styles.ringSide}>
            <Text style={[type.h3, { color: colors.text }]}>Today's intentions</Text>
            {intentions.length === 0 ? (
              <Text style={[type.small, { color: colors.faint }]}>Set them in the Ritual tab</Text>
            ) : (
              intentions.slice(0, 3).map((it, i) => (
                <Text key={i} style={[type.small, { color: colors.muted, marginTop: 4 }]}>
                  {i + 1}. {it}
                </Text>
              ))
            )}
            <PrimaryButton
              title={active.length === 0 ? '＋ Add your first task' : '⚡ Plan my day'}
              onPress={active.length === 0 ? () => setSheetOpen(true) : handlePlan}
              small
              style={{ marginTop: spacing.sm }}
            />
            {!isPro && active.length > 0 && (
              <Text style={[type.caption, { color: colors.faint, marginTop: 6 }]}>
                Free: {Math.max(0, FREE_PLANS_PER_DAY - plansUsed)} plan{plansUsed === 0 ? '' : 's'} left today
              </Text>
            )}
          </View>
        </View>

        <Text style={[type.h3, styles.sectionTitle]}>Tasks ({active.length})</Text>
        {active.length === 0 ? (
          <Card>
            <Text style={[type.body, { color: colors.muted, textAlign: 'center' }]}>
              Nothing here yet. Add a task, then hit “Plan my day” and watch the magic. ✨
            </Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {active.map((t) => (
              <TaskRow
                key={t.id}
                task={t}
                onToggle={() => {
                  toggleTask(t.id);
                  analytics.track('task_completed', {});
                }}
                onDelete={() =>
                  Alert.alert('Delete task?', t.title, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => removeTask(t.id) },
                  ])
                }
              />
            ))}
          </View>
        )}

        {doneCount > 0 && (
          <>
            <Text style={[type.h3, styles.sectionTitle]}>Shipped ({doneCount})</Text>
            <View style={{ gap: spacing.sm }}>
              {doneTasks.map((t) => (
                <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} onDelete={() => removeTask(t.id)} />
              ))}
            </View>
          </>
        )}

        <PrimaryButton title="＋ Add task" variant="ghost" onPress={() => setSheetOpen(true)} style={{ marginTop: spacing.lg }} />
        {!isPro && active.length >= FREE_TASK_LIMIT - 2 && (
          <Text style={[type.caption, { color: colors.faint, textAlign: 'center', marginTop: 8 }]}>
            Free plan: up to {FREE_TASK_LIMIT} tasks · Pro is unlimited
          </Text>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={sheetOpen} animationType="slide" transparent onRequestClose={() => setSheetOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setSheetOpen(false)} />
        <View style={styles.sheet}>
          <Text style={[type.h2, { color: colors.text, marginBottom: spacing.md }]}>New task</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What needs shipping?"
            placeholderTextColor={colors.faint}
            style={styles.input}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />
          <Text style={[type.smallBold, styles.optLabel]}>Priority</Text>
          <View style={styles.optRow}>
            {(['high', 'medium', 'low'] as Priority[]).map((p) => (
              <Pressable key={p} onPress={() => setPriority(p)} style={[styles.opt, priority === p && styles.optActive]}>
                <Text style={[type.smallBold, { color: priority === p ? colors.white : colors.muted }]}>{p}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[type.smallBold, styles.optLabel]}>Energy needed</Text>
          <View style={styles.optRow}>
            {(['high', 'medium', 'low'] as Energy[]).map((e) => (
              <Pressable key={e} onPress={() => setEnergy(e)} style={[styles.opt, energy === e && styles.optActive]}>
                <Text style={[type.smallBold, { color: energy === e ? colors.white : colors.muted }]}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[type.smallBold, styles.optLabel]}>Estimate (minutes)</Text>
          <View style={styles.optRow}>
            {['15', '30', '60', '90'].map((m) => (
              <Pressable key={m} onPress={() => setEstimate(m)} style={[styles.opt, estimate === m && styles.optActive]}>
                <Text style={[type.smallBold, { color: estimate === m ? colors.white : colors.muted }]}>{m}</Text>
              </Pressable>
            ))}
          </View>
          <PrimaryButton title="Add task" onPress={handleAdd} style={{ marginTop: spacing.lg }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  proPill: {
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  milestone: { marginBottom: spacing.md, alignItems: 'center' },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  ringSide: { flex: 1 },
  sectionTitle: { color: colors.text, marginBottom: spacing.sm, marginTop: spacing.md },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  input: {
    backgroundColor: colors.bgSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optLabel: { color: colors.muted, marginTop: spacing.md, marginBottom: spacing.xs },
  optRow: { flexDirection: 'row', gap: spacing.sm },
  opt: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optActive: { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep },
});
