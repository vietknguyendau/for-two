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
