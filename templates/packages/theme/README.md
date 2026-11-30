# @repo/theme

Single source of truth for Light & Dark theme colors across Web (`apps/web`, `@repo/ui`) and Mobile (`apps/mobile` Uniwind).

## Branding your project

1. Edit `brand` and `brand-foreground` (and optionally `ring`) inside `tokens.json` for both `light` and `dark` themes.
2. Run `pnpm theme:sync` from the repo root.
3. Run `pnpm verify` — tests verify that `light` and `dark` define identical keys and that Web & Mobile stylesheets match `tokens.json`.

## Semantic tokens

- **Surfaces & text:** `background`, `foreground`, `surface`, `surface-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `border`, `input`, `ring`
- **Brand slot (dev-defined):** `brand`, `brand-foreground`
- **Action / status colors:** `destructive` (red), `success` (green), `info` (blue), `warning` (yellow)
