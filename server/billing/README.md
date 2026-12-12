# 0.21.8 — staged server verification design (not deployed)

This branch is isolated from main and Google Play publishing. The pure server module is an executable foundation, not a complete production backend.

Current 0.21.7: native Billing verifies the signed receipt, acknowledges locally, caches locally, and has no account binding. Preserve that release and existing legitimate purchases.

## Integration gates
1. Separate restricted Play verification identity (view purchase/order data and acknowledge only as supported). Use short-lived credentials from a trusted server-side identity or securely provisioned secret; never ship a service-account key or reuse CI's OIDC token in the app. Google Cloud and Play permissions need explicit setup. No credentials committed here.
2. Authenticated Supabase endpoint: validate user JWT and live account/session, rate limit requests, derive a stable HMAC account binding from server secret and user ID, return only the opaque binding to Android. Pass it to setObfuscatedAccountId at purchase. Do not accept arbitrary account IDs or a client-selected test flag.
3. Durable private ledger: unique token digest, owner, product and state, check timestamps; RLS and no anon/authenticated direct access. Encrypt raw tokens with a server-only key for later rechecks (not in this core). Atomically serialize writes per token, enforce immutable ownership; verify persistence before acknowledgment. Separate test from production grants. Never log tokens or return them to other users.
4. Supabase authenticated read returns only the caller's effective entitlement. Multiple valid receipts are OR-ed; one refunded token must not clear another. Explicitly link guest identity transfers to ownership with existing verified transfer flow; no claim by email/nickname or first submitter. Define account deletion retention and user-requested recovery before deploying. Legacy 0.21.7 receipts lack binding: preserve Play-device restore; do not silently assign them to an arbitrary cloud account.
5. Recheck stored tokens on bounded schedule and via authenticated Pub/Sub RTDN. Verify notifications, then query Google; do not trust event payload alone. Handle cancellations, full refunds/voids, pending and consumed tokens. Retry temporary API failures without taking away a legitimate cached grant. Reconcile acknowledgement after partial failures. Do not grant on unknown API state.
6. Android integration: authenticated binding, token submission, server entitlement + offline compatibility, no premature switch of acknowledgement authority. Validate legacy and fresh purchases on license tester devices, refund/revoke, account swap, offline/resume, and account deletion. Keep all ads test-only until rollout gates passed.

Core uses ProductPurchaseV2 (fixed package and product), explicit PURCHASED state, unconsumed quantity, non-refunded quantity, account binding and acknowledgement. Unknown/malformed responses fail closed for new grants. Core tests mock Google and the store; no hosted schema, secret, function, client change, RTDN subscription, or real purchase has been configured in this branch.

References:
- https://developer.android.com/google/play/billing/lifecycle/one-time
- https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.productsv2
- https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.products/acknowledge
- https://supabase.com/docs/guides/functions/auth

## Private ledger draft
SQL is tested only in disposable PostgreSQL CI. No hosted migration applied. Immutable ownership and test flag; monotonic states; separate test grants; multiple active tokens OR-ed. Revocation is terminal for that token (manual recovery needed if Google corrects an erroneous terminal state). No app role has access. Cascade on account deletion is the proposed draft policy, pending review of recovery and legal retention. No raw token persistence yet; encrypted token storage, dedicated backend role, durable lock adapter, authenticated endpoint and real Google credentials remain integration gates. Do not run ci-bootstrap.sql on Supabase.

## Endpoint and encrypted token storage draft
The POST handler implements binding/status/verify, bounded JSON, server-only test eligibility, injected per-user quota, Auth user verification followed by live session validation, and redacted errors. The vault uses AES-256-GCM with random 96-bit IV and token hash + owner as authenticated context. The database adapter requires a dedicated session-mode PostgreSQL connection (not transaction pooler) and autocommits the encrypted record before acknowledgement. SQL quota is 30 requests per user per minute; production needs additional edge abuse protection. New tests cover auth, aggregate entitlement, crypto, rate limit, session adapter and database schema. This is NOT a deployed Edge Function: driver checkout/release, live session query, restricted DB role, Google OAuth provider, secrets, native HTTP integration, scheduler/RTDN and real-device tests remain. No hosted changes. Vault key rotation and retention design required before production; fixture keys are not deployable.
