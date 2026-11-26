## What changed

<!-- One or two sentences. -->

## AI workflow evidence

- [ ] `antislop-code` and `no-ai-design-slop` skills read
- [ ] Official docs opened and cited for backend/auth/DB/Cloudflare/Expo work

```text
Skills read: ...
Docs read:   ... (exact URLs, or "none — UI-only change")
```

## Verification

- [ ] `pnpm verify` passed and output is pasted below
- [ ] `pnpm test:e2e` passed (or no user flow changed)
- [ ] New/changed route has tests
- [ ] Zod validation on every new boundary; no `any`
- [ ] No secret, token or PII added
- [ ] Boundaries respected; no silent new dependency
- [ ] Migration generated and applied locally (or none)
- [ ] Folder `README.md` and relevant skill/recipe updated (or none needed)
- [ ] `security-review` checklist completed

```text
pnpm typecheck: ...
pnpm lint:       ...
pnpm format:     ...
pnpm test:       ...
pnpm build:      ...
```

## Risks / follow-ups
