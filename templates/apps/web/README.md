# apps/web

React single-page app built with Vite and deployed to Cloudflare Pages.

## What it uses

- **TanStack Router** — typed routing, file-map defined in `src/router.tsx`
- **TanStack Query** — server state; queries live under `src/features/*/api.ts`
- **TanStack Table** — tables, e.g. the users list
- **TanStack Form** — validated forms
- **Zustand** — small cross-component UI store in `src/store/`
- **Zod** — schemas imported from `@repo/shared`
- **lucide-react** — icons
- **Tailwind CSS v4** — `@import "tailwindcss"` in `src/styles.css`
- **@repo/ui** — shared buttons/inputs/cards

## Commands

```bash
pnpm --filter web dev      # http://localhost:5173
pnpm --filter web build
pnpm --filter web deploy   # Cloudflare Pages
```

`VITE_API_URL` points at the Worker (default `http://localhost:8787`).

## Where things go

| Need | Path |
|---|---|
| Page/feature | `src/features/<name>/` |
| Route registration | `src/router.tsx` |
| API call | `src/features/<name>/api.ts` using `hc<AppType>()` from `src/lib/api.ts` |
| Auth client | `src/lib/auth-client.ts` |
| UI state | `src/store/` (Zustand) |
| Shared components | `packages/ui` |
| e2e test | `e2e/` (Playwright) |

Never hand-write `fetch` with local types — use the typed Hono client. For any non-UI logic, read `agent/AGENTS.md` first.
