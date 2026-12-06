/**
 * Shipped — RevenueCat integration (react-native-purchases).
 *
 * Real SDK wiring behind a lazy native import so the Expo web build
 * (used for screenshots + demo footage) keeps working. Two modes:
 *
 *  - "revenuecat": native build + API keys present → live StoreKit / Play
 *    Billing through RevenueCat. Source of truth for Pro.
 *  - "dev": web, simulator without keys, or missing config → local mock
 *    entitlement, ALWAYS labeled "DEV MODE" in the UI. Lets judges and the
 *    demo exercise the full paywall flow without a store account.
 *
 * Dashboard setup for the parent: see REVENUECAT_CONFIG.md.
 */
import { Platform } from 'react-native';
import { config, isDevMode } from '../config';
import { analytics } from './analytics';

export const ENTITLEMENT_ID = 'pro';

export interface PackageView {
  identifier: string;
  productId: string;
  priceString: string;
  period: 'monthly' | 'annual' | 'lifetime' | 'unknown';
  trialDays: number | null;
}

export type PurchasesMode = 'revenuecat' | 'dev';

type Listener = (isPro: boolean) => void;

// Lazy so web never touches the native module.
function loadPurchases(): any | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-purchases');
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

function apiKeyForPlatform(): string {
  if (Platform.OS === 'ios') return config.revenueCat.iosApiKey;
  if (Platform.OS === 'android') return config.revenueCat.androidApiKey;
  return '';
}

const DEV_PACKAGES: PackageView[] = [
  {
    identifier: '$rc_monthly',
    productId: 'shipped_pro_monthly',
    priceString: '$7.99/mo',
    period: 'monthly',
    trialDays: 7,
  },
  {
    identifier: '$rc_annual',
    productId: 'shipped_pro_annual',
    priceString: '$49.99/yr',
    period: 'annual',
    trialDays: 7,
  },
];

class PurchasesService {
  mode: PurchasesMode = 'dev';
  private sdk: any | null = null;
  private listeners = new Set<Listener>();
  private cachedPro = false;
  private offeringsCache: PackageView[] | null = null;
  private rcPackagesById = new Map<string, any>();

  async init(): Promise<void> {
    const sdk = loadPurchases();
    const key = apiKeyForPlatform();
    if (sdk && key && !isDevMode()) {
      try {
        sdk.configure({ apiKey: key, appUserID: null });
        this.sdk = sdk;
        this.mode = 'revenuecat';
        sdk.addCustomerInfoUpdateListener((info: any) => {
          const pro = this.entitlementActive(info);
          this.cachedPro = pro;
          this.emit(pro);
        });
        this.cachedPro = await this.refreshStatus();
      } catch (e) {
        // Fall through to dev mode — never crash on billing init.
        this.mode = 'dev';
        this.sdk = null;
      }
    } else {
      this.mode = 'dev';
    }
    analytics.track('purchase_restored', { mode: this.mode });
  }

  private entitlementActive(customerInfo: any): boolean {
    try {
      return Boolean(customerInfo?.entitlements?.active?.[ENTITLEMENT_ID]);
    } catch {
      return false;
    }
  }

  private emit(pro: boolean): void {
    for (const cb of this.listeners) {
      try {
        cb(pro);
      } catch {
        /* ignore */
      }
    }
  }

  onProChange(cb: Listener): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  async refreshStatus(): Promise<boolean> {
    if (this.mode === 'revenuecat' && this.sdk) {
      try {
        const info = await this.sdk.getCustomerInfo();
        this.cachedPro = this.entitlementActive(info);
      } catch {
        // keep last known
      }
    }
    return this.cachedPro;
  }

  isProSync(): boolean {
    return this.cachedPro;
  }

  /** Used by dev mode to simulate the entitlement after a mock purchase. */
  setDevPro(pro: boolean): void {
    if (this.mode === 'dev') {
      this.cachedPro = pro;
      this.emit(pro);
    }
  }

  async getPackages(): Promise<PackageView[]> {
    if (this.offeringsCache) return this.offeringsCache;
    if (this.mode === 'revenuecat' && this.sdk) {
      try {
        const offerings = await this.sdk.getOfferings();
        const current = offerings?.current;
        if (current?.availablePackages?.length) {
          this.rcPackagesById.clear();
          const mapped: PackageView[] = current.availablePackages.map((p: any) => {
            this.rcPackagesById.set(p.identifier, p);
            return {
              identifier: p.identifier,
              productId: p.product?.identifier ?? p.identifier,
              priceString: p.product?.priceString ?? '',
              period:
                p.packageType === 'MONTHLY'
                  ? 'monthly'
                  : p.packageType === 'ANNUAL'
                    ? 'annual'
                    : p.packageType === 'LIFETIME'
                      ? 'lifetime'
                      : 'unknown',
              trialDays: p.product?.introPricePeriod ? 7 : null,
            };
          });
          this.offeringsCache = mapped;
          return mapped;
        }
      } catch {
        // fall through to dev packages
      }
    }
    this.offeringsCache = DEV_PACKAGES;
    return DEV_PACKAGES;
  }

  /**
   * Purchase a package. Returns true when the `pro` entitlement is active
   * afterwards. In dev mode this simulates the sheet + trial start.
   */
  async purchase(pkg: PackageView): Promise<{ success: boolean; trialStarted: boolean }> {
    analytics.track('purchase_started', { productId: pkg.productId, mode: this.mode });
    if (this.mode === 'revenuecat' && this.sdk) {
      try {
        let rcPkg = this.rcPackagesById.get(pkg.identifier);
        if (!rcPkg) {
          const offerings = await this.sdk.getOfferings();
          const avail = offerings?.current?.availablePackages ?? [];
          for (const p of avail) this.rcPackagesById.set(p.identifier, p);
          rcPkg = this.rcPackagesById.get(pkg.identifier);
        }
        if (!rcPkg) return { success: false, trialStarted: false };
        const { customerInfo } = await this.sdk.purchasePackage(rcPkg);
        const pro = this.entitlementActive(customerInfo);
        this.cachedPro = pro;
        this.emit(pro);
        if (pro) {
          analytics.track('purchase_completed', { productId: pkg.productId });
          if (pkg.trialDays) analytics.track('trial_started', { days: pkg.trialDays });
        }
        return { success: pro, trialStarted: pro && (pkg.trialDays ?? 0) > 0 };
      } catch (e: any) {
        if (e?.userCancelled) analytics.track('purchase_cancelled', { productId: pkg.productId });
        return { success: false, trialStarted: false };
      }
    }
    // DEV MODE: simulate the purchase sheet succeeding with a free trial.
    await new Promise((r) => setTimeout(r, 900));
    this.setDevPro(true);
    analytics.track('purchase_completed', { productId: pkg.productId, dev: true });
    analytics.track('trial_started', { days: pkg.trialDays ?? 7, dev: true });
    return { success: true, trialStarted: true };
  }

  async restore(): Promise<boolean> {
    if (this.mode === 'revenuecat' && this.sdk) {
      try {
        const info = await this.sdk.restorePurchases();
        const pro = this.entitlementActive(info);
        this.cachedPro = pro;
        this.emit(pro);
        if (pro) analytics.track('purchase_restored', {});
        return pro;
      } catch {
        return false;
      }
    }
    return this.cachedPro;
  }

  async presentCodeRedemptionSheet(): Promise<void> {
    if (this.mode === 'revenuecat' && this.sdk && Platform.OS === 'ios') {
      try {
        await this.sdk.presentCodeRedemptionSheet();
      } catch {
        /* ignore */
      }
    }
  }
}

export const purchases = new PurchasesService();
