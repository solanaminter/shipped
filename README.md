# 🚀 Shipped — AI Day Planner

**Live Demo:** https://shipped-demo-lime.vercel.app

**Demo Video:** https://www.youtube.com/watch?v=-Fd5Jf6IGvQ

**Plan your day in 30 seconds. Ship your goals.**

Shipped turns a chaotic to-do list into a time-blocked day tuned to your energy curve — deep work in the morning peak, admin after lunch, breaks protected. One tap generates your AI day plan; a focus timer, daily ritual (morning check-in + evening review), and streaks keep you coming back; a shareable weekly review card grows the loop.

Built for the **RevenueCat Shipaton 2026** — monetization-first, with a real RevenueCat-powered paywall (7-day free trial → Pro).

## Demo

🎬 **Demo video** (under 2:00): [`assets/video/shipped-demo.mp4`](assets/video/shipped-demo.mp4) — also on YouTube (link added at publish time).

The video walks through the real app end-to-end: onboarding → one-tap AI day plan → focus timer → streak ritual → stats & share card → the RevenueCat paywall with free trial → architecture → growth story.

## Screenshots

| Today | AI Day Plan | Paywall |
|---|---|---|
| ![Today](assets/screenshots/today.png) | ![Plan](assets/screenshots/plan.png) | ![Paywall](assets/screenshots/paywall.png) |

(All screenshots are 1179×2556, captured from the real app — no device frames.)

## Demo site (`web/`)

A self-contained static landing page (plain HTML/CSS/JS — independent of the app
codebase) with the hero, feature walkthrough, embedded demo video, Pro/pricing
story, and growth-loop pitch. Built for the "Live Demo" field in the submission.

Deploy (run by the maintainer — never in CI or by builders):

```bash
cd web && vercel deploy
```

## Features

- ⚡ **One-tap AI day plan** — heuristic scheduler scores tasks by priority × urgency × energy-fit, packs them into focus blocks with breaks, respects lunch, and reports overflow honestly (free: 1 plan/day · Pro: unlimited)
- 🎯 **Focus timer** — 25/50/90-min sessions linked to tasks; completed minutes feed your streak
- 🔥 **Daily ritual** — morning check-in (top 3 intentions) + evening review (1–5 rating); streaks with milestone celebrations
- 📊 **Weekly review card** — shareable image card (view-shot + OS share sheet); the viral growth loop
- 💜 **RevenueCat paywall** — `pro` entitlement, monthly/annual with 7-day free trial, restore purchases, iOS code-redemption sheet; dev-mode simulation clearly labeled for review
- 🔔 **Retention hooks** — two quiet daily local reminders (plan + review); OneSignal wiring for smart streak nudges (optional app id)
- 📈 **Analytics hooks** — every monetization & growth moment instrumented (`src/services/analytics.ts`)

## Tech

- **React Native + Expo SDK 57** (TypeScript), React Navigation bottom tabs + native stack
- **State:** zustand + AsyncStorage persistence — works fully offline/standalone
- **Billing:** `react-native-purchases` (RevenueCat SDK) — real StoreKit/Google Play billing in native builds; honest DEV MODE on web/simulators without keys
- **Push:** `react-native-onesignal` (optional) + `expo-notifications` local reminders
- **Share:** `react-native-view-shot` + `expo-sharing`
- **Tests:** jest unit tests for the planning, streak, and stats engines (`__tests__/`) — run with `npm test`

## Permissions

The app requests **notifications only** — two quiet daily reminders (morning plan, evening review). No location, camera, contacts, or tracking.

## Getting started

```bash
npm install
cp .env.example .env   # add RevenueCat + OneSignal keys (optional; dev mode works without)
npx expo start
```

Run the tests:

```bash
npm test
```

Typecheck:

```bash
npx tsc --noEmit
```

## Store publishing

This repo is **submission-ready for local validation** (app + tests + demo video + assets).
Store publication (EAS build/signing, App Store Connect / Play Console listings, RevenueCat
dashboard products, sandbox purchase testing) is run by the maintainer. Full checklist +
RevenueCat dashboard setup: [`REVENUECAT_CONFIG.md`](REVENUECAT_CONFIG.md) and
[`SUBMISSION_BRIEF.md`](SUBMISSION_BRIEF.md).

Key facts for review:
- Bundle ids: `com.greenrobin.shipped` (iOS + Android)
- RevenueCat entitlement: `pro` · products: `shipped_pro_monthly` ($7.99), `shipped_pro_annual` ($49.99), both with 7-day free trial
- First public release window: Aug 1 – Sep 30, 2026 ✅ (brand-new app)
- Reviewer shortcut: paywall → "Unlock Pro (DEV)" toggles the entitlement instantly; also provide a promo code / free trial per Shipaton rules

## Project structure

```
App.tsx                  — navigation + service init
src/
  engine/                — pure-TS planning, streak, stats engines (tested)
  state/store.ts         — zustand store + persistence
  services/              — purchases (RevenueCat), onesignal, notifications, share, analytics
  screens/               — Onboarding, Today, Plan, Focus, Ritual, Stats, Paywall, Settings
  components/            — TaskRow, ProgressRing, ShareCard, buttons, cards
  theme.ts / config.ts   — design system + env config
__tests__/               — jest unit tests
assets/                  — icon, screenshots, demo video
```

## Privacy & Terms

- [Privacy Policy](PRIVACY.md)
- [Terms of Service](TERMS.md)

## License

MIT © 2026 Solana Minter — see [LICENSE](LICENSE).
