# SUBMISSION BRIEF — Shipped · RevenueCat Shipaton 2026

**Entrant:** Solana Minter (solo) · solanaminter@gmail.com
**Links:** GitHub https://github.com/solanaminter · LinkedIn https://linkedin.com/in/solanaminter
**Deadline:** September 30, 2026, 11:45 PM PDT
**Live demo:** https://shipped-demo-lime.vercel.app
**Not a student — do not enter the student-only Next Gen Award.**

## What it is

**Shipped — AI Day Planner.** Your to-do list is not a plan: one tap turns tasks into a
time-blocked day tuned to your energy curve (deep work in the morning peak, admin after
lunch, breaks and lunch protected). Focus timer, 2-minute daily ritual (morning
intentions + evening review), streaks with milestones, and a shareable weekly review card.

## RevenueCat integration (the monetization story)

- **Entitlement:** `pro` · **Products:** `shipped_pro_monthly` ($7.99/mo),
  `shipped_pro_annual` ($49.99/yr) — both with **7-day free trial**.
- Free tier: 1 AI plan/day, 8 active tasks, watermarked share cards.
- Pro: unlimited plans/tasks, re-plans, focus analytics, smart streak nudges,
  watermark-free share cards.
- Real `react-native-purchases` SDK wiring (`src/services/purchases.ts`); honest
  clearly-labeled DEV MODE on web/simulators without billing keys — never a fake
  live-purchase claim. iOS code-redemption sheet included.
- **Judge access:** paywall → "Unlock Pro (DEV)" toggles the entitlement instantly for
  review; provide a promo code if the trial is insufficient.

## Prize strategy

Primary: **Grand Prize + HAMM + Design Award**. Natural fits: **Growth Loop**
(shareable weekly review cards) and **OneSignal** retention (streak nudges, local +
push reminders). Architecture diagram and growth/retention story are in the demo video.

## Demo video

`assets/video/shipped-demo.mp4` (91.5s, narrated, 1920×1080) — real running-app
footage (CDP/X11 capture of the actual app), end-to-end walkthrough, paywall + trial,
architecture diagram, growth/retention story. YouTube link added at publish time
(parent uploads; video must be public).

## Repo state (what's done locally)

- ✅ Expo SDK 57 + TypeScript app, tested engines (25 jest tests), `tsc` clean
- ✅ Web export builds; 3 store screenshots (1179×2556, no device frame) + 1024 icon
- ✅ RevenueCat/OneSignal lazy native imports, degrade cleanly
- ✅ Privacy policy, terms, MIT license (© 2026 Solana Minter)
- ✅ `eas.json`; `app.json` bundle ids `com.greenrobin.shipped`

## Still needed (parent/maintainer — NOT done locally)

1. `npx expo-doctor` clean + fix findings
2. Apple Developer / Google Play access; App Store Connect + Play Console listings
3. RevenueCat project: entitlement `pro`, products `shipped_pro_monthly` /
   `shipped_pro_annual` + 7-day trials, public SDK keys in `.env`
   (see REVENUECAT_CONFIG.md); replace the all-zero EAS projectId in `app.json`
4. OneSignal app ID + switch plugin to production mode; verify Android
   notification permission behavior with `permissions: []`
5. Real sandbox purchase test on device; EAS production build + signing
6. Fix Android monochrome icon (currently derived from dark bg, not a true glyph)
7. Store review submission; judge promo codes if needed
8. YouTube upload of the demo (public), link in README + Devpost submission

## Store metadata

- **Name:** Shipped — AI Day Planner · **Subtitle:** Plan your day in 30 seconds
- **Category:** Productivity · **Permissions:** notifications only
- **Description:** Turn your to-do list into a shippable day. Shipped builds an AI
  day plan in 30 seconds — deep work in your morning energy peak, admin after lunch,
  breaks protected. Focus timer, daily ritual, streaks, and shareable weekly wins.
  Free: one AI plan a day. Shipped Pro: unlimited plans, smart re-plans, focus
  analytics, 7-day free trial.
- **Keywords:** planner, focus, habits, productivity, time blocking, streaks, todo
