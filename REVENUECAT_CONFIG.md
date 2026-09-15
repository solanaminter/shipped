# RevenueCat + Store Config — Shipped

Everything the parent must do in dashboards to turn this repo into a live,
purchasable app. The code is already wired; nothing in `src/` needs to change
— only keys, dashboard objects, and store listings.

## 0. What the code expects (do not rename)

| Item | Value |
|---|---|
| RevenueCat entitlement id | `pro` |
| Monthly product id | `shipped_pro_monthly` — $7.99, **7-day free trial** |
| Annual product id | `shipped_pro_annual` — $49.99, **7-day free trial** |
| iOS bundle id | `com.greenrobin.shipped` |
| Android package | `com.greenrobin.shipped` |
| iOS SDK key env | `EXPO_PUBLIC_RC_IOS_KEY` |
| Android SDK key env | `EXPO_PUBLIC_RC_ANDROID_KEY` |
| OneSignal app id env (optional) | `EXPO_PUBLIC_ONESIGNAL_APP_ID` |

The app reads keys at build time from `.env` / EAS secrets. **Without keys the
app runs in clearly-labeled DEV MODE** (paywall simulates the trial) — perfect
for screenshots and the demo video, not for submission.

## 1. RevenueCat dashboard (app.revenuecat.com)

1. Create project **"Shipped"** → add iOS app (bundle `com.greenrobin.shipped`,
   upload App Store Connect API key) and Android app (package
   `com.greenrobin.shipped`, upload Google Play service-account JSON).
2. **Entitlements** → New → identifier `pro`.
3. **Products**: the store products below auto-import once the apps are linked.
4. **Offerings** → create offering `default` → attach package `$rc_monthly`
   (→ `shipped_pro_monthly`) and `$rc_annual` (→ `shipped_pro_annual`); attach
   both to the `pro` entitlement.
5. **API keys** → copy the iOS + Android **public SDK keys** into
   `EXPO_PUBLIC_RC_IOS_KEY` / `EXPO_PUBLIC_RC_ANDROID_KEY` (EAS secrets or `.env`).
6. (Optional, for the judge promo-code requirement) **Customer Center / promo**:
   create 3–5 promo offer codes for `shipped_pro_monthly` in App Store Connect
   and note one in the Devpost submission so judges can unlock Pro instantly.

## 2. App Store Connect (iOS)

1. New app → **Shipped — AI Day Planner**, bundle `com.greenrobin.shipped`,
   SKU `shipped-001`.
2. **Subscriptions group** "Shipped Pro":
   - `shipped_pro_monthly` — $7.99/mo, **1-week free trial**, reference name "Shipped Pro Monthly"
   - `shipped_pro_annual` — $49.99/yr, **1-week free trial**, reference name "Shipped Pro Annual"
   - Add localized display name/description; upload review screenshot; fill the
     subscription review notes ("Core value: unlimited AI day plans…").
3. Fill **App Privacy**: data collected — none beyond on-device; usage data
   (analytics) optional — declare honestly at submit time.
4. **Age rating** 4+, category **Productivity**.
5. Version 1.0.0 → build from EAS (`eas build --platform ios`), TestFlight,
   submit for review. **App Review typically takes 24–72h — submit by ~Sep 26.**

## 3. Google Play Console (Android)

1. New app → **Shipped — AI Day Planner**, package `com.greenrobin.shipped`.
2. **Monetize → Subscriptions** → create:
   - `shipped_pro_monthly` — $7.99/mo, 7-day free trial
   - `shipped_pro_annual` — $49.99/yr, 7-day free trial
3. Complete **Data safety** form: no data collected/shared (analytics is
   console-only until a sink key is set — declare accordingly).
4. Content rating questionnaire → Everyone; category **Productivity**.
5. Upload AAB from EAS (`eas build --platform android`), complete store
   listing (icon, screenshots from `assets/screenshots/`, feature graphic),
   roll out to production. **Play review typically 1–3 days (new accounts can
   take up to 7) — submit by ~Sep 23.**

## 4. OneSignal (optional, $25k retention category)

1. app.onesignal.com → new app **Shipped** → get **App ID** →
   `EXPO_PUBLIC_ONESIGNAL_APP_ID`.
2. The app already tags `streak_days` on every plan generation — build a
   Journey: "streak_days = 0 for 2 days → win-back push", "milestone 7/30 →
   congratulations push".
3. Without an app id the app silently falls back to local reminders — no crash.

## 5. Build commands (parent runs)

```bash
cd ~/workspace/hackathons/shipaton/shipped
npm install
eas build --platform all --profile production   # needs EAS login + projectId in app.json
eas submit --platform all                        # or upload manually
```

> **Dev builds note:** `react-native-purchases` and `react-native-onesignal`
> are native modules — they do NOT run in Expo Go. Use `eas build --profile
> development` for on-device testing, `npx expo start --web` for screenshots.

## 6. Verify before submitting to Devpost

- [ ] Fresh install → onboarding → sample day → "Plan my day" works
- [ ] Paywall opens from plan-limit, task-limit, and ★ pill
- [ ] Sandbox purchase activates Pro (★ PRO in header, watermark gone)
- [ ] Restore purchases works; iOS code-redemption sheet presents
- [ ] Airplane mode: everything except purchase works (standalone ✓)
- [ ] Judge access: free trial live OR promo code pasted in Devpost form
