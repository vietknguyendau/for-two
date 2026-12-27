# Decisions

- **2026-12-27 — Keep the shared PIN for now.** Per-parent accounts deferred to P2 (see SECURITY.md); hardening done instead (lockouts, min length, recoverable reset).
- **2026-12-27 — Original 5-tab layout stays.** A phase-based 4-tab layout was tried and reverted at Viet's request. Stage-specific content appears inside Today instead.
- **2026-12-27 — Daily pregnancy goals removed from Today** (and their reminders).
- **2026-12-27 — Birth only counts when confirmed** (`hospital.info.born`), after a stray birth date flipped the app into newborn mode.
- **2026-12-27 — No new framework, database or paid service.** Plain JS + Vercel functions + existing Upstash keep cost at $0 (free tiers).
- **2026-12-27 — Offline via network-first service worker** so updates are never stuck behind a stale cache.
- **2026-12-27 — OB instructions outrank built-in contraction rules** wherever both appear.

## 2026-12-27 — P2/P3 decisions

**Deadlines need a source.** The insurance window defaults to 30 days from the federal HIPAA special-enrollment rule (29 CFR 2590.701-6(b)(3); U.S. DOL, checked 2026-12-27). The family can change it to whatever their plan allows. The MN birth certificate fee ($26 first, $19 each extra; MDH, checked 2026-12-27) is shown with its source. No other government deadlines are hardcoded.

**Leave countdown only from dates the family enters.** No assumed leave length.

**Calendar = .ics export, not Google Calendar sync.** Gets appointments, leave and the insurance deadline into either phone's calendar with no OAuth, no new credentials, no recurring cost, and nothing sent to a third party. Google Calendar sync can be added later if wanted; it needs a separate privacy review and OAuth setup.

**Health records are family-entered.** No vaccine schedule or dosing is built in. Vaccines and medicines are typed from the pediatrician's records.

**Future Fund is a calculator, not a financial product.** Balances are typed in; no account numbers, no credentials, no transactions. Projection uses standard future-value math (monthly compounding, fixed deposit) with the assumed return shown and selectable (0/3/5/7%), and a plain disclaimer. No tax rules are stated.

**Multiple children: forward-compatible, not built.** New records and memories carry `childId: 'c1'`. Older data (feeds, care, growth) is single-child. A future migration should add `childId` defaults on read (non-destructive), never rewrite stored data.

**Per-parent accounts: not now.** Two phones sharing one PIN works for a two-person household and avoids a login system. Revisit if grandparents or a nanny need access; that would need real accounts and role-based visibility (visitors must never see medical records).

**AI assistant: evaluated, not built.** Sending family/medical logs to an AI API is a new data flow and a recurring cost, so it needs explicit approval. If approved: opt-in per question, send only the fields needed, never recovery notes (which stay on Christina's phone), answers framed as "talk to your pediatrician/OB" for anything medical, and no auto-sent messages.

**FamilySync integration: narrow export only.** The .ics file is the integration point. No shared storage.
