/**
 * Shipped — runtime configuration.
 *
 * All secrets come from EXPO_PUBLIC_* env vars so nothing is committed.
 * When keys are missing the app runs in DEV mode (clearly labeled in UI),
 * which is what the demo video and screenshots use. The parent wires real
 * keys before store submission — see REVENUECAT_CONFIG.md.
 */

export const config = {
  revenueCat: {
    iosApiKey: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '',
    androidApiKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '',
  },
  oneSignalAppId: process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID ?? '',
  analyticsKey: process.env.EXPO_PUBLIC_ANALYTICS_KEY ?? '',
  /** RevenueCat entitlement id — must match the dashboard. */
  entitlementId: 'pro',
  /** App / bundle identifiers — must match App Store Connect / Play Console. */
  iosBundleId: 'com.greenrobin.shipped',
  androidPackage: 'com.greenrobin.shipped',
  supportEmail: 'solanaminter@gmail.com',
  privacyUrl: 'https://github.com/solanaminter/shipped#privacy',
  termsUrl: 'https://github.com/solanaminter/shipped#terms',
} as const;

export function isDevMode(): boolean {
  return !config.revenueCat.iosApiKey && !config.revenueCat.androidApiKey;
}
