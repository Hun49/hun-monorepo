---
name: add-file-upload
description: Use when adding, reading or validating R2 objects in the Cloudflare BUCKET binding.
---

# Add a file upload

## Gate

Read https://developers.cloudflare.com/r2/ and cite it.

## Steps

1. Keep R2 access in `@repo/cloud` (`putObject`, `readObject`); routes only call helpers.
2. Validate with Zod from `@repo/shared`: strict key pattern, content-type allowlist, hard size limit.
3. Require `requireAuth`. Derive keys from the session user where possible; never trust a filename.
4. Set `httpMetadata.contentType` on writes and `Cache-Control` on reads.
5. Test: valid upload, invalid type, oversized body, anonymous access.

Never store PII in keys or serve user-controlled HTML from the app origin.
