# Release checklist

1. `npm run gate` passes.
2. `npm run test:e2e` passes.
3. Phone-size screenshots of changed screens checked in light and dark mode.
4. New fields are additive; old data loads without errors (e2e seeds older-shaped data).
5. No secrets, no family data in the diff or docs.
6. Push the branch, confirm the Vercel preview builds (READY) and loads.
7. Merge to `main` (fast-forward), confirm the production deployment is READY.
8. Rollback: Vercel → Deployments → previous READY deployment → Promote (instant), or `git revert` and push.
9. Update `docs/HANDOFF.md`.
