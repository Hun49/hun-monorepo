# @repo/auth

Better Auth configuration shared by the API (and referenced by clients).

## What it provides

- `createAuth(env)` — Better Auth instance built per request from Worker bindings
- Email/password authentication
- **Expo plugin** (`expo()`) for native sessions and social flows
- **Optional Telegram plugin** — enabled only when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_BOT_USERNAME` are present

## Usage

```ts
import { createAuth } from "@repo/auth";
app.all("/api/auth/*", (c) => createAuth(c.env).handler(c.req.raw));
```

## Enabling Telegram

1. Create a bot with BotFather and configure the domain or Mini App.
2. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_BOT_USERNAME` as Worker secrets.
3. Read https://github.com/vcode-sh/better-auth-telegram, then run `npx auth@1.7.17 generate` to add the plugin's fields to `packages/db/src/schema/auth.ts` and create a new Drizzle migration.

**Never guess Better Auth APIs.** Read https://www.better-auth.com/docs and cite the exact pages in your report.
