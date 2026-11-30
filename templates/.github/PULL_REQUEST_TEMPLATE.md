## What changed

<!-- One or two sentences explaining the goal and scope. -->

## AI workflow & TDD evidence

- [ ] Read `.agents/skills/` (`anti-hack`, `anti-design-slop`, `tdd-workflow`, `performance-and-craft`, `docs-first-and-current-apis`)
- [ ] Checked current official docs or installed `.d.ts` types before coding
- [ ] Followed `Red -> Green -> Refactor` (failing test added/verified before fix)

```text
Skills read: ...
Docs / .d.ts checked: ... (exact URLs or files, or "none — trivial copy change")
```

## Verification

- [ ] `pnpm verify` passed (`typecheck`, `oxlint`, `oxfmt`, `test`, `build`)
- [ ] `pnpm test:e2e` passed (or no user flow changed)
- [ ] Protected routes enforce auth + ownership (`WHERE user_id = ?`) + Zod validation
- [ ] Theme changes synced (`pnpm theme:sync`) and checked in Light + Dark + System modes
- [ ] No secret, token, PII, or `any` / suppression added
- [ ] Docs/migrations updated (`docs/HANDOFF.md`, `README.md`, additive SQL migration)

```text
pnpm typecheck: ...
pnpm lint:       ...
pnpm format:     ...
pnpm test:       ...
pnpm build:      ...
```

## Risks / follow-ups
