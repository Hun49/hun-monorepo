---
name: add-ui-feature
description: Use when adding or changing a React page, component, form, TanStack Query hook, or Playwright test in apps/web.
---

# Add a UI feature

## Inputs

User-visible behavior, the API endpoint it uses, loading/error/empty states, and accessibility requirements.

## Steps

1. Put the page or feature under `apps/web/src/features/<area>/` and register it in `apps/web/src/App.tsx`.
2. Fetch data with TanStack Query. The query function calls `api` from `apps/web/src/lib/api.ts` — never a hand-written `fetch`.
3. Validate user input with the Zod schema from `@repo/shared`; show field-level errors.
4. Use `@repo/ui` primitives for buttons, inputs, labels and cards.
5. Implement all four states: loading, error, empty, and success.
6. Accessibility: every input has a visible label, every control is keyboard reachable, errors are announced, and focus is managed after navigation.
7. Add a Playwright spec under `apps/web/e2e/` covering the flow, including an anonymous redirect when protected.
8. Keep the component small; extract a hook if data logic grows.

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm test:e2e
pnpm build
```

## Common mistakes

- `useEffect` + `fetch` instead of a query hook.
- An `onClick` on a non-interactive element instead of a button.
- Missing `aria` labels or error text not associated with its input.
- Forgetting `credentials: "include"` when adding a new API client.
- Rendering an array without a stable `key`.
