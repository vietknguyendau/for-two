# Security

## Verified (by automated tests)
- Every API route requires the family PIN (`x-app-pin`), compared in constant time.
- Wrong PINs: lockout after 20 per address per 15 minutes; global pause after 200 per hour.
- `APP_PIN` shorter than 6 characters makes the API refuse to run.
- Reset requires explicit confirmation and keeps a 30-day server copy.
- Photo uploads limited to small image data URLs (≤ 350 KB).
- No CORS headers: other websites cannot read the API from a browser.

## Partially verified / assumptions
- HTTPS everywhere (Vercel sets HSTS; observed in response headers).
- Data at rest encrypted by Upstash (vendor claim).
- Server secrets (`KV_*`, `APP_PIN`) live only in Vercel env vars; `scripts/check.mjs` fails the build gate if a secret-looking literal appears in shipped files.

## Known limitations
- Shared PIN, not per-person accounts. The PIN is stored on each phone. Anyone with an unlocked phone has access.
- No audit log of who changed what (entries carry a `by` name set per phone, not authenticated).

## Per-parent accounts (evaluation)
Individual accounts (e.g. passkeys or email magic links) would allow revoking one phone, per-person privacy (Christina's recovery notes) and audit trails. Cost: an auth provider or custom session layer, a data migration and more failure modes right before delivery. Recommendation: keep the shared PIN through the newborn period; revisit in P2 with a session-token design (PIN → signed, expiring token; per-device revoke).

## Family tracker (added 2026-12-28)
- `/track.html#t=<token>` is a read-only page for family. `GET /api/track?t=` returns only `{stage, at, mom, baby}` — no hospital, medical, or log data. Covered by an API test that checks the exact keys.
- Token: 18 random bytes (base64url), kept in the URL hash so it isn't sent in referrers or server logs; compared in constant time. Page is `noindex` and `no-referrer`.
- Changing the stage, making a new link, or turning it off requires the app PIN. Turning it off deletes the record; old links show "isn't active". Making a new link invalidates the old one.
- Updates (2026-12-28): parents can post short text updates (≤1000 chars since 2026-12-31, `<>` stripped) with an optional compressed photo (≤350 KB, `data:image/` only), and an optional https album link (validated server-side, rendered only if it starts with https://). Photos are stored in `ft:trackph` and served only with a valid token for an existing post; turning the tracker off or making a new link deletes them. Anyone with the link can see posts and photos — the app says so next to the composer.
- Alerts (2026-12-29): standard Web Push via the `web-push` library (no third-party account, no cost). VAPID keys are generated once by the server and stored in Redis `ft:vapid` (never in the repo or logs). Family subscribe with the tracker token only (no PIN); subscriptions are validated (https endpoint, key lengths), capped at 200, stored in `ft:tracksubs` keyed by endpoint hash, and removed when the push service says the device is gone (404/410), when the link is turned off, or when a new link is made. The notification text is always generic ("New update. Tap to see.") so lock screens never reveal the stage or a post. iPhone requires the page to be added to the Home Screen; a per-link manifest (`/api/track?manifest=<token>`) makes the Home Screen icon open the right link.
- Reactions (2026-12-31): family tap emoji (💙 ❤️ 🙏 🎉 😍 💪) on posts and the current stage with the link token; anonymous (no names stored), one per device per emoji (hashed random device id), stored per field in `ft:trackreact` so they can't overwrite parents' posts; per-IP limit 200/10 min, total cap 5000; removed with the post, on turn-off, or new link.
- Visit booking (2027-01-01): parents add open times (PIN) and open/close booking. Family book with the tracker token: name (≤40), party size 1–6, optional note (≤200), and a required health confirmation. One booking per time, claimed atomically with HSETNX in `ft:trackvisit`. Family see only open/taken, never names; only the device that booked can cancel (hashed random device id); parents see names and can remove bookings or times. Per-IP limit 20/hour. Cleared on turn-off or new link.
- Visit calendar (2027-01-02): replaces added open times. Parents set visiting hours, visit length and days ahead (`vcfg`, with their IANA time zone) and block times (`vblocked`, capped at 1000). The server checks every booking is inside visiting hours, on a slot boundary, in the future, within the days shown, and not blocked, before claiming it with HSETNX. Family see only taken/blocked times, never names.
