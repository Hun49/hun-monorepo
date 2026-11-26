---
name: add-file-upload
description: Use when adding, reading, validating or deleting files in the Cloudflare R2 bucket bound as BUCKET.
---

# Add a file upload

## Inputs

Allowed content types, size limit, key strategy, and who may upload.

## Steps

1. Keep all R2 access in `apps/api/src/routes/uploads.ts` (or a dedicated `packages/db`-style repository if it grows).
2. Validate with a Zod schema from `@repo/shared`:
   - key matches `/^[a-zA-Z0-9/_. -]{1,200}$/` — never trust a client filename,
   - `contentType` is an explicit allowlist,
   - body has a hard size limit (the template uses 1 MB of base64).
3. Require authentication with `requireAuth`. Derive the key from the session user id where possible.
4. Set `httpMetadata.contentType` on `put`, and a conservative `Cache-Control` on reads.
5. Add a test for: valid upload, invalid content type, oversized body, and anonymous access.
6. Document any new key convention in `docs/recipes/r2-upload.md`.

## Verification

```bash
pnpm --filter api test
pnpm verify
npx wrangler deploy --dry-run --config apps/api/wrangler.toml
```

## Common mistakes

- Trusting the uploaded filename or MIME type without validation.
- Storing secrets or user PII in object keys.
- Serving user-controlled HTML from the same origin (XSS risk).
- Missing a size limit, which can exceed the Worker request limit.
- Reading an object without handling the `null` case.
