import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius } from '../theme';
import { useStore, useIsPro } from '../state/store';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { DevBadge } from '../components/DevBadge';
import { purchases } from '../services/purchases';
import { oneSignal } from '../services/onesignal';
import { scheduleDailyReminders, cancelDailyReminders, requestReminderPermission } from '../services/notifications';
import { analytics } from '../services/analytics';
import { config, isDevMode } from '../config';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={[type.body, { color: colors.text }]}>{label}</Text>
      {children}
    </View>
  );
}

export function SettingsScreen({ navigation }: { navigation: any }) {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetAll = useStore((s) => s.resetAll);
  const loadSampleDay = useStore((s) => s.loadSampleDay);
  const isPro = useIsPro();

  const toggleReminders = async (v: boolean) => {
    updateSettings({ reminders: v });
    if (v) {
      const granted = await requestReminderPermission();
      if (granted) await scheduleDailyReminders(settings.dayStartHour);
      else {
        Alert.alert('Permission needed', 'Enable notifications in system settings to get daily reminders.');
        updateSettings({ reminders: false });
      }
    } else {
      await cancelDailyReminders();
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[type.h1, { color: colors.text, marginBottom: spacing.md }]}>⚙️ Settings</Text>
        <DevBadge mode={purchases.mode} />

        <Text style={[type.h3, styles.section]}>Subscription</Text>
        <Card>
          <Row label={isPro ? '★ Shipped Pro — active' : 'Shipped Free'}>
            <PrimaryButton
              title={isPro ? 'Manage' : 'Upgrade'}
              small
              onPress={() => navigation.navigate('Paywall')}
            />
          </Row>
          <Text style={[type.caption, { color: colors.faint, marginTop: spacing.xs }]}>
            Billing: {purchases.mode === 'revenuecat' ? 'RevenueCat · live store billing' : 'DEV MODE · simulated'}
            {oneSignal.isReady() ? ' · OneSignal connected' : ''}
          </Text>
        </Card>

        <Text style={[type.h3, styles.section]}>Your day</Text>
        <Card>
          <Row label="Day starts">
            <HourStepper value={settings.dayStartHour} onChange={(v) => updateSettings({ dayStartHour: v })} />
          </Row>
          <Row label="Day ends">
            <HourStepper value={settings.dayEndHour} onChange={(v) => updateSettings({ dayEndHour: v })} />
          </Row>
          <Row label="Focus block">
            <MinStepper value={settings.focusMin} step={5} onChange={(v) => updateSettings({ focusMin: v })} suffix="m" />
          </Row>
          <Row label="Break length">
            <MinStepper value={settings.breakMin} step={5} onChange={(v) => updateSettings({ breakMin: v })} suffix="m" />
          </Row>
          <Row label="Daily reminders">
            <Switch value={settings.reminders} onValueChange={toggleReminders} trackColor={{ true: colors.primary }} />
          </Row>
        </Card>

        <Text style={[type.h3, styles.section]}>Data</Text>
        <Card>
          <PrimaryButton title="🎲 Load sample day" variant="ghost" onPress={loadSampleDay} />
          <PrimaryButton
            title="🗑 Reset everything"
            variant="ghost"
            onPress={() =>
              Alert.alert('Reset all data?', 'Tasks, streaks and history will be erased.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: resetAll },
              ])
            }
            style={{ marginTop: spacing.sm }}
          />
        </Card>

        <Text style={[type.h3, styles.section]}>About</Text>
        <Card>
          <Text style={[type.small, { color: colors.muted }]}>
            Shipped 1.0.0 · Made for the RevenueCat Shipaton 2026{'\n'}
            Permissions: notifications only — daily plan & review reminders. No location, camera, or contacts.
          </Text>
          <View style={styles.links}>
            <Pressable onPress={() => Linking.openURL(config.privacyUrl)}>
              <Text style={[type.smallBold, { color: colors.primary }]}>Privacy</Text>
            </Pressable>
            <Pressable onPress={() => Linking.openURL(config.termsUrl)}>
              <Text style={[type.smallBold, { color: colors.primary }]}>Terms</Text>
            </Pressable>
            <Pressable onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)}>
              <Text style={[type.smallBold, { color: colors.primary }]}>Support</Text>
            </Pressable>
          </View>
          {isDevMode() && (
            <Text style={[type.caption, { color: colors.faint, marginTop: spacing.sm }]}>
              Recent events: {analytics.recent(5).map((e) => e.event).join(', ') || 'none yet'}
            </Text>
          )}
        </Card>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function HourStepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(Math.max(5, value - 1))} style={styles.stepBtn}>
        <Text style={styles.stepTxt}>−</Text>
      </Pressable>
      <Text style={[type.bodyBold, { color: colors.text, minWidth: 64, textAlign: 'center' }]}>
        {String(value).padStart(2, '0')}:00
      </Text>
      <Pressable onPress={() => onChange(Math.min(12, value + 1))} style={styles.stepBtn}>
        <Text style={styles.stepTxt}>＋</Text>
      </Pressable>
    </View>
  );
}

function MinStepper({ value, step, onChange, suffix }: { value: number; step: number; onChange: (v: number) => void; suffix: string }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(Math.max(step, value - step))} style={styles.stepBtn}>
        <Text style={styles.stepTxt}>−</Text>
      </Pressable>
      <Text style={[type.bodyBold, { color: colors.text, minWidth: 64, textAlign: 'center' }]}>
        {value}{suffix}
      </Text>
      <Pressable onPress={() => onChange(Math.min(180, value + step))} style={styles.stepBtn}>
        <Text style={styles.stepTxt}>＋</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  section: { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface2,
    alignItems: 'center', justifyContent: 'center',
  },
  stepTxt: { color: colors.text, fontSize: 18, fontWeight: '700' },
  links: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
});
