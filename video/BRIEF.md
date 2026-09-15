---
workflow: general-video
flow: automation
storyboard: no
message: "Shipped turns your task list into a shippable day — free to try, Pro via RevenueCat"
destination: youtube
aspect: 1920x1080
language: en
length: 100s
angle: product-demo
audience: RevenueCat Shipaton 2026 judges + future App Store viewers
---

## Intent

A narrated demo video (under 2:00) for the RevenueCat Shipaton 2026 submission of
**Shipped — AI Day Planner** by Solana Minter. It must show a real end-to-end app
walkthrough (actual running-app footage, no mockups), the RevenueCat paywall with
7-day free trial, a high-level architecture section, and the growth/retention story.
Tone: playful "shipping energy", purple-forward, confident. TTS narration, no
copyrighted music or trademarks.

## Assets

- ../assets/video/clip_walkthrough.mp4 — real app footage: onboarding → plan → focus (CDP screencast)
- ../assets/video/clip_ritual_stats.mp4 — real app footage: ritual + stats/share tabs
- ../assets/video/clip_paywall.mp4 — real app footage: the RevenueCat paywall (DEV MODE labeled)
- ../assets/video/vo_s1_hook.mp3 … vo_s6_outro.mp3 — TTS narration, Meta AI Smooth voice
- ../assets/icon.png — 1024×1024 app icon (violet bolt)
- ../assets/screenshots/today.png, plan.png, paywall.png — 1179×2556 store screenshots (also usable as poster frames)

## Customizations

- Phone-framed footage: 585×1278 captures presented in a device frame on the 1920×1080 canvas.
- Architecture scene: animated diagram (Expo app → RevenueCat → App Store / Google Play; on-device streaks/reminders; OneSignal).
- No BGM resolved (HeyGen not signed in; local narration-only mix keeps the demo crisp).

## Notes

- Hard limit: final render must be under 120 seconds.
- DEV MODE labels in footage are honest disclosure (no real billing keys in this environment); the narration states billing goes through RevenueCat on the stores.
- Deterministic render: no network fetches, no unseeded randomness, one paused GSAP timeline.
- Final MP4 lands at ../assets/video/shipped-demo.mp4 and is linked from the repo README.
