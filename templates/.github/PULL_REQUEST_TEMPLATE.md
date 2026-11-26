## What changed

<!-- One or two sentences. -->

## Why

<!-- Link the issue or describe the problem. -->

## Verification

- [ ] `pnpm verify` passed and output is pasted below
- [ ] `pnpm test:e2e` passed (or no user flow changed)
- [ ] New/changed route has tests
- [ ] Zod validation on every new boundary; no `any`
- [ ] No secret, token or PII added
- [ ] Boundaries respected; no silent new dependency
- [ ] Migration generated and applied locally (or none)
- [ ] Docs/skill/recipe updated (or none needed)
- [ ] `security-review` skill checklist completed

```text
pnpm typecheck: ...
pnpm lint:       ...
pnpm test:       ...
pnpm build:      ...
```

## Risks / follow-ups

<!-- Be honest about what was not covered. -->
