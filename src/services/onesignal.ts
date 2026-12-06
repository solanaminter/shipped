/**
 * Shipped — OneSignal integration (retention + the $25k "Keep Them Coming
 * Back" category). Lazy native import; no-ops cleanly when the app id is
 * missing or on web. Local expo-notifications reminders remain the
 * fallback so the ritual survives without any dashboard setup.
 */
import { Platform } from 'react-native';
import { config } from '../config';

function loadOneSignal(): any | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-onesignal');
    return mod.OneSignal ?? mod.default?.OneSignal ?? mod.default ?? null;
  } catch {
    return null;
  }
}

class OneSignalService {
  private ready = false;
  private sdk: any | null = null;

  async init(): Promise<boolean> {
    const appId = config.oneSignalAppId;
    const sdk = loadOneSignal();
    if (!sdk || !appId) return false;
    try {
      sdk.initialize(appId);
      // Thoughtful, minimal prompts: only after the user finishes onboarding.
      sdk.Notifications.requestPermission(false);
      this.sdk = sdk;
      this.ready = true;
      return true;
    } catch {
      return false;
    }
  }

  isReady(): boolean {
    return this.ready;
  }

  /** Tag the live streak so OneSignal journeys can branch on it. */
  async setStreakTag(streak: number): Promise<void> {
    if (!this.ready || !this.sdk) return;
    try {
      this.sdk.User?.addTag('streak_days', String(streak));
    } catch {
      /* ignore */
    }
  }

  async login(userId: string): Promise<void> {
    if (!this.ready || !this.sdk) return;
    try {
      this.sdk.login(userId);
    } catch {
      /* ignore */
    }
  }
}

export const oneSignal = new OneSignalService();
