# Handoff

_Last updated: 2026-12-27 by Claude. Update this before stopping work._

## Current state
- **Branch:** `p1-family` (P0 merged to `main` on 2026-12-27 as 2aa27f0).
- **Current task:** P0–P3 shipped. Remaining items need Viet's approval (see Open decisions).
- **Production:** https://for-two-kappa.vercel.app (Vercel project `for-two`, auto-deploys from `main`).

## Completed in P0
- Shared server PIN check (`api/_auth.js`) for `/api/state` and `/api/photo`: per-address lockout (20 wrong / 15 min), global lockout (200 wrong / hour), minimum PIN length 6, Vercel client IP header.
- Recoverable reset: requires `confirm: "DELETE"`; server keeps `ft:trash:<ts>:*` for 30 days.
- Honest sync indicator (pill at top): Synced only after the server confirms and nothing is unsent; otherwise Syncing / Offline — saved on this phone / Action required.
- Local snapshots: one per day, last 3 days, restore from More → Backup; snapshot taken before import, restore and reset.
- Offline: `sw.js` network-first cache of the app shell (never caches `/api`).
- Labor logistics: hospital address, night entrance, parking, OB + phone, doula (Natalie) + phone, OB instructions (shown first in Go time and contraction timer), Layla & Ragnar care plan; readiness rows jump to each field; one-tap call rows in Go time and quiet mode.
- Birth transition form: date, time, weight, length, place, delivery type (optional), first family photo, birth story; edit later via "Birth details"; undo; labor history kept in `meta.laborLog`.
- Tests: `npm run gate` (syntax/secret check + 13 server tests), `npm run test:e2e` (15 browser checks with two phones against the real API code).

## Completed in P1 (so far)
- Dad Mode / Mom Mode: Today orders cards by which parent uses the phone (`for-two-who`).
- Help requests: Christina taps Water / Snack / Take the baby / etc.; Viet sees "Christina needs…" first with On it / Done; notification + vibration on the receiving phone after sync; faster sync while requests are open.
- Caregiver handoff: who's on and since when, last feed / diaper / sleep, meds in last 24h, handoff note, one-tap hand off; history in `meta.handoffs`.
- Household: shared recurring tasks with defaults (water bottle, meals, bottles, pump parts, dishes, laundry, dog feeding separately, dog potty, groceries, pharmacy), owner, completion history, no scores; compact list on Viet's Today, full list in More.
- Visitors (More): add visits, status, pause all visits, English and Vietnamese messages (Vietnamese needs a family read-through).

- Night mode: dim red screen, big buttons in thumb reach (nurse L/R with next side highlighted, wet/dirty/both, bottle with size, asleep/awake, burped), live feed timer.
- Recovery (Christina's phone only): check-ins stored in localStorage `for-two-recovery` and never synced. Only "how I feel" and "what would help" are shared, and only when she ticks Share (`meta.momShare`, shown on Viet's Today for 12h). Pain, medicine and notes stay local and are NOT in exported backups. Copy button for appointments. No medical interpretation; points to her OB and her OB's instructions.
- Layla and Ragnar (More): vet, meal times, notes, and a general newborn-prep checklist (`meta.dogs`) that recommends a certified trainer for behavior.
- Production APP_PIN set (≥6 chars) and verified 2026-12-27: `/api/state` returns 401 without the PIN. GitHub repo made private.

## Completed in P2/P3
- More → Xander: Paperwork and leave (leave dates from HR, plan's insurance days with source, MN fees with source, link to paperwork checklist); Leave countdown card on Today once dates are set.
- Calendar export (.ics) of upcoming appointments, leave dates and the insurance deadline.
- Xander's health records (checkup, vaccine, illness, medicine, allergy, other), allergy banner, copy for doctor.
- Memories with photos and a printable memory book (birth details + memories; Print or save as PDF).
- Future Fund: accounts by nickname with balances, $250/$500/custom monthly, 0/3/5/7% assumed return, estimate at 18 plus comparison table, disclaimer.
- Evaluations (DECISIONS.md): multi-child, per-parent accounts, AI assistant, FamilySync export.

## Family tracker (2026-12-28)
- Pizza-tracker style page for family (`track.html`, `api/track.js`). Six stages: Order placed, Labor started, Heading in, Settled in, Pushing, He's here. Parents tap stages in the Go time card; sending a family update text advances it to match; the first labor text includes the link when the tracker is on. After birth the card appears with the announcement texts.

## Tracker alerts (2026-12-29)
- Family tap 🔔 Get alerts on the tracker page (iPhone: Add to Home Screen first). Parents' stage changes and posts send a generic notification. App card shows how many phones get alerts. `track-sw.js` handles notifications only (no caching).

## Test results (2026-12-27)
- `npm run gate`: check passed; 13/13 tests pass.
- `npm run test:e2e`: 40/40 pass (incl. tracker, alerts with a stubbed push service) (Chromium via Playwright, 390×900), including P1 request, handoff, household, visitor, night mode, dog checklist, a check that private recovery notes never reach the server, leave/insurance settings, calendar file, records/memories/fund sync, fund math, memory book.

## Known issues / risks
- **Cloud sync is OFF in production**: `APP_PIN` is not set in Vercel. Needs Viet to choose a PIN (≥ 6 chars), add it, redeploy. Blocked on the family, by design.
- PIN is stored on each phone in localStorage and sent as a header over HTTPS. Acceptable for a two-person family app; per-parent accounts evaluated in DECISIONS.md.
- Reminders only fire while the app is open or recently backgrounded (no push service).
- `index.html` is a single ~250 KB file with one inline script; modularization is P2+ tech debt.

## Unverified assumptions
- Upstash encrypts data at rest (vendor documentation; not independently verified).
- Service worker behavior on iOS home-screen apps (verified only in desktop Chromium).

## Deployment status
- See the latest entry in DECISIONS.md / git log. Every release: preview deploy → check → merge to `main`.

## Database migration status
- No destructive migrations. New fields are additive inside `ft:meta` (`hospital.info.*`, `famSent`, `laborLog`, etc.). Old clients ignore them.

## Required approvals
- Viet: set `APP_PIN` in Vercel (credential).
- Medical content: postpartum/newborn guidance beyond the family's own protocols stays limited to established warning signs; any new clinical content needs review.

## Exact next steps
1. Once `APP_PIN` is set: open the app on both phones, enter PIN, confirm the pill says Synced on both, log a test entry, confirm it appears on the other phone, delete it.
2. Open decisions for Viet: Google Calendar sync (OAuth + privacy review), AI assistant (new data flow + API cost), per-parent accounts (only if more caregivers need access).
