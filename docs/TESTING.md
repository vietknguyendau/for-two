# Testing

- `npm run check` — syntax-checks the inline app script and every shipped JS file; fails on secret-looking literals.
- `npm test` — server tests (`tests/merge.test.mjs`, `tests/api.test.mjs`) against an in-memory Redis (`tests/fake-redis.mjs`).
- `npm run gate` — both of the above. Required before every merge to `main`.
- `npm run test:e2e` — `tests/e2e/smoke.mjs`: starts a local server with the real API code, opens two phones in Chromium (390×900), and checks first-sync merge, sync pill honesty, go time, readiness jumps, OB instructions, cross-phone labor mode, undo, birth form save and correction, cross-phone feeds, snapshots and offline state. Needs Playwright with Chromium installed.
- No type checker or linter is configured (plain JavaScript, no build). The syntax check is the lint gate for now.
