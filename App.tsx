import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from './src/theme';
import { useStore } from './src/state/store';
import { purchases } from './src/services/purchases';
import { oneSignal } from './src/services/onesignal';
import { configureNotificationHandler } from './src/services/notifications';
import { OnboardingScreen } from './src/screens/Onboarding';
import { TodayScreen } from './src/screens/TodayScreen';
import { PlanScreen } from './src/screens/PlanScreen';
import { FocusScreen } from './src/screens/FocusScreen';
import { RitualScreen } from './src/screens/RitualScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { PaywallScreen } from './src/screens/PaywallScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.primary },
};

const TABS: Array<{ name: string; emoji: string; component: React.ComponentType<any> }> = [
  { name: 'Today', emoji: '☀️', component: TodayScreen },
  { name: 'Focus', emoji: '🎯', component: FocusScreen },
  { name: 'Ritual', emoji: '🔥', component: RitualScreen },
  { name: 'Stats', emoji: '📊', component: StatsScreen },
];

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
      }}
    >
      {TABS.map((t) => (
        <Tab.Screen
          key={t.name}
          name={t.name}
          component={t.component}
          options={{
            tabBarIcon: () => <Text style={{ fontSize: 22 }}>{t.emoji}</Text>,
            tabBarLabel: t.name,
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function App() {
  const onboarded = useStore((s) => s.onboarded);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribePro: (() => void) | undefined;

    (async () => {
      await Promise.all([
        configureNotificationHandler(),
        purchases.init().then(() => {
          // Mirror RevenueCat truth into the store for snappy UI.
          const pro = purchases.isProSync();
          if (purchases.mode === 'revenuecat') {
            useStore.getState().setPro(pro, 'revenuecat');
          }
          unsubscribePro = purchases.onProChange((p) => {
            if (purchases.mode === 'revenuecat') useStore.getState().setPro(p, 'revenuecat');
          });
        }),
        oneSignal.init(),
      ]);
      if (active) setReady(true);
    })();

    return () => {
      active = false;
      unsubscribePro?.();
    };
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <Text style={{ fontSize: 64 }}>🚀</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!onboarded ? (
            <Stack.Screen name="Onboarding">
              {(props) => <OnboardingScreen {...props} onDone={() => {}} />}
            </Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="PlanResult" component={PlanScreen} />
              <Stack.Screen
                name="Paywall"
                component={PaywallScreen}
                options={{ presentation: 'modal' }}
              />
              <Stack.Screen name="Settings" component={SettingsScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
});
