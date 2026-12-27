# Architecture

- **Client:** `index.html` (HTML, CSS and one inline script; no build step). Content in `guides.js`, `hospital.js`, `grow.js` (globals). `sw.js` adds offline caching.
- **Server:** Vercel Node functions in `api/`: `state.js` (sync), `photo.js` (photos), `_auth.js` (shared PIN check, not a route).
- **Storage:** Upstash Redis (Vercel integration). Keys: `ft:meta` (one JSON doc), `ft:days` (hash of day → JSON), `ft:photos` (hash of id → JPEG data URL), `ft:fail:*` (lockout counters), `ft:trash:*` (30-day reset backups). All keys use the `ft:` prefix because the database is shared with another app.
- **Local:** `localStorage` keys `for-two-v2` (state), `for-two-base` (last server copy, for merging), `for-two-pending`, `for-two-pin`, `for-two-who` (which parent uses this phone), `for-two-snap-YYYY-MM-DD` (daily snapshots), `ft-ph-*` (cached photos).

## Sync model
1. Each phone keeps the full state locally and works offline.
2. Edits mark `meta` or specific days as pending; a push sends `{base, value}` per item.
3. The server does a three-way merge (`merge3`) of base, this phone's value and the stored value, and writes with compare-and-set (Lua `EVAL`), retrying up to 8 times.
4. Lists of objects merge by `id`; string lists as sets; conflicting scalars: newest save wins; edits beat deletions.
5. On a phone's first sync, the base is the app's blank defaults, so defaults never overwrite real data.
6. Pull every 60 s (15 s during labor, nursing, pumping or contraction timing), on app open and when back online.

## Data model (main fields)
- `meta.settings`, `meta.tasks`, `meta.hospital{done,custom,prefs,prefNotes,info}`, `meta.labor` / `meta.laborLog`, `meta.feedSession`, `meta.pumpSession`, `meta.babyGrowth[]`, `meta.grow{done,custom}`, `meta.classNotes[]`, `meta.contractions[]`, `meta.famSent`.
- `days[YYYY-MM-DD]`: `done`, `logs[]`, `feeds[]`, `care[]`, `pumps[]`, `mood`, `note`, `symptoms[]`.
- Multiple children: not yet modeled (single `Xander`); see ROADMAP P3.
