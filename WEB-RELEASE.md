# TAFL Club Web — staged release

Production URL: https://play.taflclub.com/ (root, not taflclub.com/play/).
taflclub.com remains the separate marketing site. Build from the same www sources as Android, with browser-only adapters injected into dist/web. No second engine, separate account namespace or multiplayer room pool.

## Preview
Run npm ci, node scripts/build-web.mjs, node scripts/test-web.mjs. The build emits a static root package and checksum manifest. CI on web-0.21.12 builds an artifact without deploying. Preview robots.txt blocks crawling; remove that block only at public launch.
Keep all four rule families, local/AI/online modes, tutorial, puzzles, editor, ratings, cloud and localization. Browser-only desktop tweaks preserve the native Android layout. Native-only FCM, Play Billing, Android telemetry and review prompts remain disabled on browser; web replacements are separate tasks.

## Hosting
Use a dedicated static site with HTTPS and a CNAME for play.taflclub.com. If using GitHub Pages, configure a separate Pages project or deployment from this repository; do not change the existing tafl-website Pages domain. Set DNS only after the hosting target is known and domain ownership verified. Add a Play button to the marketing site after the actual game is reachable. No DNS changes are made by this preview.
## Google sign-in
Add exact redirect URL https://play.taflclub.com/ in existing Supabase Auth URL Configuration. Preserve Android app scheme URLs and existing site/account deletion redirects. Keep the existing Google OAuth client and Supabase callback. PKCE verifier and guest merge ticket live in sessionStorage in the initiating browser tab; reject callbacks from other origins or paths, strip auth query params, validate returned user before session commit. Browser refresh-token storage follows the existing client; production security review needed before loading third-party scripts. Test new account, existing Android account, guest merge, sign-out, deletion and interrupted/canceled sign-in. No auth settings or production records changed by this commit.
## Ads
Native AdMob remains unchanged. Browser adapter supports H5 Games Ad Placement API interstitial/rewarded placements once a reviewed approved AdSense/H5 provider and certified consent solution are connected. Default is disabled; never fetch ad scripts or reserve blank ad space before configuration. Consent refusal, no fill and dismissal cannot grant a rated hint. Banner/display, browser entitlement verification (server-authoritative), publisher approval, ads.txt, privacy and real ad QA remain launch gates. No invented publisher IDs or live ads. No ads in active online matches. Review third-party script/session isolation and CSP before enabling.
## Acceptance
Real Android↔browser match with two independent accounts (both directions, move, invite, clock, disconnect/reconnect, resign, result), shared Google account sync, mobile Chrome/Safari and desktop Chrome/Firefox/Safari, keyboard and touch, short windows and local two-player. Existing API source allows cross-origin game requests; production CORS and auth must still be verified. No public release until validated. Merge the 600-puzzle reserve when ready.

### Web profile polish
Desktop profile removes the redundant title/back header, keeps settings in the profile card and uses the shared segmented tabs. Equal-width overview panels, compact games grid, date-only activity details and direct replay from recent online games. Replay opened from the recent list returns to the profile; replay opened from the full archive returns to that archive. Preview only; Android and production deployment unchanged.

### Desktop profile layout fix
Hide the desktop profile settings shortcut (sidebar access remains), use mouse-drag calendar scrolling without a visible scrollbar, and correct grid placement specificity. Geometry regression checks verify non-overlapping Games sections, bounds, side-by-side and stacked layouts, including Russian labels. Mouse-drag checks retain normal day selection.

### Daily puzzle web preview (0.22.3)
Shared daily UTC schedule of 346 verified reserve positions; actual board preview, separate adaptive training, daily completion synced in existing puzzle-progress records and counted in streak/activity. Daily play does not change adaptive rating or active training checkpoint. Desktop navigation opens the mode chooser, not an automatic training match. Web-only preview; no Android build or production deployment.

### Weekly difficulty validation
The 84 unique scheduled positions use the existing puzzleDifficulty engine heuristic, evaluated on the actual verified positions. Scores strictly increase Monday through Sunday, with five five-move Sundays and seven four-move Sundays. Scores are estimates, not human-calibrated ratings. No changes to historical daily IDs or training rating.

### Display ad layout — temporary public mocks (19.12.2026)
`SHOW_MOCK_BY_DEFAULT=true` in `web/web-banner.js` temporarily displays noninteractive, translated test placeholders on ordinary URLs. Change to false after visual review; `?adPreview=0` hides them for comparison, `?adPreview=1` shows them explicitly. No SDK, requests, tracking, persistent preview preference or Android changes.
Placements: local catalog, online lobby (hub only), puzzle hub (not active puzzle), finished game result (after action buttons), and a 300×100 mock below the desktop move log in local/online matches (desktop layout, height ≥550 CSS px). It does not reduce board width; the log scrolls independently, with 32px separation from the mock. This is a visual test only; do not enable real ads on gameplay screens until geometry, distance from all controls and policy are verified. On phones there is no active match banner. Other screens/dialogs suppress mocks. Only one placeholder per screen. Run `node scripts/build-web.mjs && node scripts/test-web-banner.mjs` for browser-free contract checks. Visual QA is still required.
Before live enablement: confirm AdSense site READY, manual ads only (Auto Ads disabled), publisher ads.txt, accepted consent flow (Google-certified CMP where required), authoritative web remove-ads entitlement and third-party script/session isolation. These mocks are not AdSense integration; replace only approved placements after those gates and owner approval. No real advertisements in the landing. Google recommends ≥150px between content ads and gameplay ([guidance](https://support.google.com/adsense/answer/2768340)).
