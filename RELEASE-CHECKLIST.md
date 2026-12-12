# TAFL Club public release checklist
Target 0.22.0. Do not promote production automatically.

## Code and automated tests
- [x] Game rules, AI, puzzles, save migrations, ratings, tutorial, online UI, notifications, local streak, review, billing staging, telemetry event allowlist have existing regression suites.
- [ ] Run unsigned 0.21.10 preflight, then signed internal build only after success.
- [ ] Device: fresh install/update from 0.21.9, offline and airplane mode, low-memory/background/rotation, phone/tablet portrait and landscape; verify progress/saves survive.
- [ ] Review localization of full UI, tutorial, legal, system notifications and listing in all 10 locales; automated coverage is not native-language proofreading.
- [x] Owner confirmed two-device online gameplay, including devices in different countries (December 12, 2026).
- [ ] Remaining specific online edge cases not individually confirmed: Google sign-in, guest merge, reconnect, clocks, rematch, turn notification, sign-out/account deletion using a disposable account.
- [ ] Device telemetry: no startup prompt, existing preferences unchanged, optional settings and revocation, QA-only signal absent on production. Default-off remains until legal basis/region handling and disclosure are reviewed. Verify production event stream, nonfatal/fatal/ANR (QA test only), streak reminder in local time/permissions, Play Review eligibility without forcing rating dialog.
- [ ] Firebase/GA4 custom dimensions: family, game_mode, board_size, rated, difficulty, outcome. Separate test stream from production reporting. Review data sharing/retention.

## Play Console (owner actions)
- [ ] App content: Data Safety based on actual Firebase, FCM, Supabase, AdMob, Billing, profile and deletion behavior; privacy link https://taflclub.com/privacy/ and account deletion https://taflclub.com/delete-account/.
- [ ] Content rating, target audience and ads declarations, app access instructions, countries, support email.
- [x] Owner confirmed personal developer account created after November 13, 2023; closed testing is required.
- [ ] Start closed testing with at least 12 continuously opted-in real testers for 14 days; recruit 15–20 for buffer, collect real feedback, then apply for production access. Start independently of payment setup; keep live ads and paid products inactive until validated.
- [ ] Store listings: title, short/full descriptions, feature graphic 1024x500, phone/tablet screenshots, app icon 512x512; validate localized listings. No fake ratings/download counts or premature payment claims.
- [ ] Check Play pre-launch report and Android vitals; investigate material crashes, ANRs, security/accessibility findings.
- [ ] Verify Play-installed version upgrade and release signing.

## Monetization (not enabled)
- [ ] Merchant profile USD payout bank details and Play permissions; create remove_ads product and verify localized pricing.
- [ ] Test license purchases: success, cancel, pending, restore/reinstall, refunds, account switch and offline. Resolve server role auth schema privilege, Google verification permission and offline key before enabling hosted verification. Keep server flag disabled until actual purchase QA.
- [ ] AdMob live units, UMP geography and privacy options, test inventory and purchased no-ads behavior, app-ads.txt and store association, policy/placements; no live activation without review.
- [ ] Owner chooses whether to launch without payments if bank setup remains blocked.
- [ ] Final internal QA, then owner explicitly approves production rollout.

Reference: https://firebase.google.com/docs/android/play-data-disclosure ; https://support.google.com/googleplay/android-developer/answer/10787469 ; https://support.google.com/googleplay/android-developer/answer/10144311 .

## Verified publishing constraints (December 12, 2026)
Google Play short description <=80 characters, full <=4000, name <=30; feature graphic 1024x500. See https://support.google.com/googleplay/android-developer/answer/9859152 and https://support.google.com/googleplay/android-developer/answer/9866151 . Personal accounts created after November 13, 2023 need closed testing with at least 12 continuously opted-in testers for 14 days before production access; verify account-specific dashboard rather than assuming internal testing satisfies this. https://support.google.com/googleplay/android-developer/answer/14151465 .
Online Analytics: game_start and game_end count client-observed matches, not unique rooms; dedupe is session-local, both players may report events, no room identifier is transmitted. Use server game counts for authoritative unique totals.

## December 12 owner updates
- [x] Owner completed all 12 initial Play Console setup tasks; store listing upload verified on all ten locales.
- [ ] Reconcile Data Safety with final enabled billing and ads SDK configuration before production.
- [ ] Signed 0.21.10 AAB for owner-managed closed testing; do not auto-upload this build to internal Play.
