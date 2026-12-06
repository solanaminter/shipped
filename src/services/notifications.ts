/**
 * Shipped — local reminder notifications (the retention hook).
 *
 * Permission asked once, right after onboarding, with a clear reason:
 * "Remind me to plan my day and protect my streak." Two quiet daily
 * nudges — morning planning + evening review. Fully local, no server.
 */
import { Platform } from 'react-native';
import { analytics } from './analytics';

let Notifications: any | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Notifications = require('expo-notifications');
} catch {
  Notifications = null;
}

const MORNING_ID = 'shipped-morning-plan';
const EVENING_ID = 'shipped-evening-review';

export async function configureNotificationHandler(): Promise<void> {
  if (!Notifications || Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestReminderPermission(): Promise<boolean> {
  if (!Notifications || Platform.OS === 'web') return false;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/** (Re)schedule the two daily ritual nudges. Idempotent. */
export async function scheduleDailyReminders(dayStartHour: number): Promise<void> {
  if (!Notifications || Platform.OS === 'web') return;
  try {
    await Promise.all([
      Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(() => {}),
      Notifications.cancelScheduledNotificationAsync(EVENING_ID).catch(() => {}),
    ]);

    const morningHour = Math.max(6, dayStartHour - 1);
    await Promise.all([
      Notifications.scheduleNotificationAsync({
        identifier: MORNING_ID,
        content: {
          title: '☀️ Plan your day in 30 seconds',
          body: 'Your AI day plan is one tap away. Protect the streak.',
        },
        trigger: { type: 'daily', hour: morningHour, minute: 30 },
      }),
      Notifications.scheduleNotificationAsync({
        identifier: EVENING_ID,
        content: {
          title: '🌙 Evening review',
          body: 'Rate your day and lock in tomorrow’s intentions.',
        },
        trigger: { type: 'daily', hour: 20, minute: 30 },
      }),
    ]);
    analytics.track('focus_started', { reminders: true });
  } catch {
    /* notifications are best-effort */
  }
}

export async function cancelDailyReminders(): Promise<void> {
  if (!Notifications || Platform.OS === 'web') return;
  try {
    await Promise.all([
      Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(() => {}),
      Notifications.cancelScheduledNotificationAsync(EVENING_ID).catch(() => {}),
    ]);
  } catch {
    /* ignore */
  }
}
