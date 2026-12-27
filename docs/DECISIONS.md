# Decisions

- **2026-12-27 — Keep the shared PIN for now.** Per-parent accounts deferred to P2 (see SECURITY.md); hardening done instead (lockouts, min length, recoverable reset).
- **2026-12-27 — Original 5-tab layout stays.** A phase-based 4-tab layout was tried and reverted at Viet's request. Stage-specific content appears inside Today instead.
- **2026-12-27 — Daily pregnancy goals removed from Today** (and their reminders).
- **2026-12-27 — Birth only counts when confirmed** (`hospital.info.born`), after a stray birth date flipped the app into newborn mode.
- **2026-12-27 — No new framework, database or paid service.** Plain JS + Vercel functions + existing Upstash keep cost at $0 (free tiers).
- **2026-12-27 — Offline via network-first service worker** so updates are never stuck behind a stale cache.
- **2026-12-27 — OB instructions outrank built-in contraction rules** wherever both appear.
