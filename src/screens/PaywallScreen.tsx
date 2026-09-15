import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, type, radius } from '../theme';
import { useStore, useIsPro } from '../state/store';
import { purchases, PackageView } from '../services/purchases';
import { PrimaryButton } from '../components/PrimaryButton';
import { Card } from '../components/Card';
import { DevBadge } from '../components/DevBadge';
import { analytics } from '../services/analytics';
import { config } from '../config';

const PERKS = [
  ['♾️', 'Unlimited AI day plans', 'Re-plan as often as life changes'],
  ['📋', 'Unlimited tasks', 'Never hit the free-task ceiling'],
  ['🧠', 'Smart re-plans', 'Auto re-plans when you finish early'],
  ['📈', 'Focus analytics', 'Energy patterns + best-hour insights'],
  ['✨', 'Watermark-free share cards', 'Clean cards for your growth loop'],
  ['🔔', 'Smart streak nudges', 'OneSignal-powered retention'],
];

const REASONS: Record<string, string> = {
  'plan-limit': 'You used your free AI plan today. Pro unlocks unlimited re-plans.',
  'task-limit': 'You hit the free task limit. Pro gives you unlimited tasks.',
  watermark: 'Pro removes the watermark from your share cards.',
};

export function PaywallScreen({ navigation, route }: { navigation: any; route: any }) {
  const reason: string | undefined = route?.params?.reason;
  const isPro = useIsPro();
  const setPro = useStore((s) => s.setPro);
  const devProOverride = useStore((s) => s.devProOverride);
  const setDevProOverride = useStore((s) => s.setDevProOverride);

  const [packages, setPackages] = useState<PackageView[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    analytics.track('paywall_viewed', { reason });
    purchases.getPackages().then((pkgs) => {
      setPackages(pkgs);
      const annual = pkgs.find((p) => p.period === 'annual');
      setSelected(annual?.identifier ?? pkgs[0]?.identifier ?? '');
    });
  }, []);

  const chosen = packages.find((p) => p.identifier === selected);

  const buy = async () => {
    if (!chosen || buying) return;
    setBuying(true);
    const { success } = await purchases.purchase(chosen);
    setBuying(false);
    if (success) {
      setPro(true, purchases.mode === 'revenuecat' ? 'revenuecat' : 'dev');
      Alert.alert('🎉 Welcome to Pro', 'Your 7-day free trial started. Ship everything.', [
        { text: "Let's go", onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Purchase not completed', 'No charge was made. You can try again anytime.');
    }
  };

  const restore = async () => {
    const ok = await purchases.restore();
    if (ok) {
      setPro(true, 'revenuecat');
      Alert.alert('Restored', 'Your Pro subscription is active again.');
      navigation.goBack();
    } else {
      Alert.alert('Nothing to restore', 'No active Shipped Pro subscription was found.');
    }
  };

  if (isPro) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.centerBox}>
          <Text style={{ fontSize: 72 }}>★</Text>
          <Text style={[type.h1, { color: colors.text, marginTop: spacing.md }]}>You're Pro</Text>
          <Text style={[type.body, { color: colors.muted, textAlign: 'center', marginTop: spacing.sm }]}>
            Unlimited plans, unlimited tasks, watermark-free cards. Ship it all.
          </Text>
          <PrimaryButton title="Back" onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DevBadge mode={purchases.mode} />
        <Pressable onPress={() => { analytics.track('paywall_dismissed', {}); navigation.goBack(); }} style={styles.close}>
          <Text style={[type.bodyBold, { color: colors.muted }]}>✕  Maybe later</Text>
        </Pressable>

        <Text style={{ fontSize: 64, textAlign: 'center' }}>🚀</Text>
        <Text style={[type.hero, styles.center, { color: colors.text }]}>Shipped Pro</Text>
        {!!reason && REASONS[reason] && (
          <Text style={[type.body, styles.center, { color: colors.warn, marginTop: spacing.sm }]}>{REASONS[reason]}</Text>
        )}
        <Text style={[type.body, styles.center, { color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.md }]}>
          Start with a <Text style={{ color: colors.text, fontWeight: '700' }}>7-day free trial</Text>. Cancel anytime.
        </Text>

        <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
          {PERKS.map(([emoji, title, sub]) => (
            <View key={title} style={styles.perk}>
              <Text style={{ fontSize: 24 }}>{emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[type.bodyBold, { color: colors.text }]}>{title}</Text>
                <Text style={[type.small, { color: colors.muted }]}>{sub}</Text>
              </View>
            </View>
          ))}
        </View>

        {packages.map((p) => {
          const active = p.identifier === selected;
          const save = p.period === 'annual' ? 'SAVE 48%' : null;
          return (
            <Pressable key={p.identifier} onPress={() => setSelected(p.identifier)} style={[styles.pkg, active && styles.pkgActive]}>
              <View>
                <Text style={[type.bodyBold, { color: colors.text }]}>
                  {p.period === 'annual' ? 'Yearly' : p.period === 'monthly' ? 'Monthly' : p.identifier}
                </Text>
                <Text style={[type.small, { color: colors.muted }]}>
                  {p.trialDays ? `${p.trialDays}-day free trial, then ` : ''}{p.priceString}
                </Text>
              </View>
              {save && (
                <View style={styles.savePill}>
                  <Text style={[type.caption, { color: colors.white }]}>{save}</Text>
                </View>
              )}
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
            </Pressable>
          );
        })}

        <PrimaryButton
          title={buying ? 'Processing…' : chosen?.trialDays ? `Start ${chosen.trialDays}-day free trial` : 'Subscribe'}
          onPress={buy}
          loading={buying}
          style={{ marginTop: spacing.md }}
        />
        <Text style={[type.caption, styles.center, { color: colors.faint, marginTop: spacing.sm }]}>
          {purchases.mode === 'revenuecat'
            ? 'Payment via App Store / Google Play through RevenueCat. Cancel anytime in store settings.'
            : 'DEV MODE: no real charge — simulates the trial flow for review.'}
        </Text>

        <View style={styles.links}>
          <Pressable onPress={restore}>
            <Text style={[type.smallBold, { color: colors.primary }]}>Restore purchase</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(config.termsUrl)}>
            <Text style={[type.small, { color: colors.faint }]}>Terms</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(config.privacyUrl)}>
            <Text style={[type.small, { color: colors.faint }]}>Privacy</Text>
          </Pressable>
        </View>

        {purchases.mode === 'dev' && (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[type.smallBold, { color: colors.warn, marginBottom: spacing.xs }]}>Judge / reviewer shortcut</Text>
            <Text style={[type.small, { color: colors.muted, marginBottom: spacing.sm }]}>
              Toggle Pro instantly to test every premium feature — no purchase needed.
            </Text>
            <Pressable
              onPress={() => {
                const next = !devProOverride;
                setDevProOverride(next);
                purchases.setDevPro(next);
                setPro(next, 'dev');
              }}
              style={[styles.toggle, devProOverride && styles.toggleOn]}
            >
              <Text style={[type.smallBold, { color: colors.white }]}>
                {devProOverride ? '✓ Pro unlocked (DEV)' : 'Unlock Pro (DEV)'}
              </Text>
            </Pressable>
          </Card>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md },
  center: { textAlign: 'center' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  close: { alignSelf: 'flex-end', padding: spacing.sm },
  perk: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  pkg: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.line,
    marginTop: spacing.sm,
  },
  pkgActive: { borderColor: colors.primary },
  savePill: { backgroundColor: colors.success, borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10, marginLeft: 'auto', marginRight: spacing.sm },
  radio: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.faint,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  links: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.lg },
  toggle: { backgroundColor: colors.surface2, borderRadius: radius.pill, padding: spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: colors.line },
  toggleOn: { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep },
});
