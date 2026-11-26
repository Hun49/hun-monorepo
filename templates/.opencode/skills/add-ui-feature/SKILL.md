---
name: add-ui-feature
description: Use when adding or changing a React page, TanStack Form, TanStack Table, Zustand state, or a Playwright test in apps/web.
---

# Add a UI feature

## Gate

Read `.agents/skills/no-ai-design-slop/SKILL.md` and `.agents/skills/antislop-code/SKILL.md` first. No generic filler, emoji icons, gratuitous cards, or decorative wrappers.

## Steps

1. Put the feature under `apps/web/src/features/<name>/` and register it in `apps/web/src/router.tsx` with `createRoute`.
2. Fetch with TanStack Query using `api` from `src/lib/api.ts` — never hand-written `fetch`.
3. Forms use TanStack Form; tables use TanStack Table; cross-component UI state uses the Zustand store in `src/store/`.
4. Validate with Zod schemas from `@repo/shared`; show field-level errors and all states (loading/error/empty/success).
5. Use `@repo/ui` primitives and `lucide-react` icons. Keep labels, focus and keyboard access correct.
6. Add a Playwright spec under `apps/web/e2e/`.

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test:e2e
pnpm build
```

## Common mistakes

- React Router or `useEffect` + `fetch` instead of TanStack Router/Query.
- Emoji used as icons; uncontrolled inputs without labels.
- Putting server logic in a component instead of the API.
- Adding a dependency for something Zod or TanStack already does.
