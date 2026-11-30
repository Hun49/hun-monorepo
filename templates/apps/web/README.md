# apps/web

React single-page app built with Vite and deployed to Cloudflare Pages.

## What it uses

- **TanStack Router** — typed lazy routing (`lazyRouteComponent` + error/pending states) in `src/router.tsx`
- **TanStack Query** — server state and targeted query invalidation
- **TanStack Table v9** — `createTableHook` + `tableFeatures` + `flexRender` (e.g. `ItemsPage`)
- **TanStack Form** — validated forms backed by `@repo/shared` Zod schemas
- **Zustand** — theme preference & UI state in `src/store/`
- **Zod** — schemas imported from `@repo/shared`
- **lucide-react** — crisp minimalist icons
- **Tailwind CSS v4 + `@repo/theme`** — Light/Dark semantic tokens synced from `packages/theme/tokens.json` (plus zero-FOUC `public/theme-init.js` and CSP `public/_headers`)
- **@repo/ui** — shared `shadcn`-compatible primitives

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
| API client | `src/lib/api.ts` using `hc<AppType>()` imported from `"api/rpc"` |
| Auth client | `src/lib/auth-client.ts` |
| UI state | `src/store/` (Zustand) |
| Shared primitives | `packages/ui` |
| Theme tokens | `packages/theme/tokens.json` (`pnpm theme:sync`) |
| e2e test | `e2e/` (Playwright) |

Never hand-write `fetch` with local types or use raw colors outside `@repo/theme`. Read `agent/AGENTS.md` and `.agents/skills/` first.
