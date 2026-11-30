---
name: add-file-upload
description: Hardened multipart upload & private download workflow for Cloudflare R2 with magic-byte validation.
---

# Add or Extend R2 File Uploads

Read `.agents/skills/security-review/SKILL.md` and `.agents/skills/tdd-workflow/SKILL.md` first.

## Security Rules

- **Multipart + size limit:** Accept `multipart/form-data` with Hono `bodyLimit` enforcing `MAX_UPLOAD_BYTES` before reading full payloads into memory.
- **Magic-byte verification:** Never trust client `Content-Type` or filename extension. Inspect binary signatures (PNG/JPEG/WEBP) or strict UTF-8 decoding (`new TextDecoder("utf-8", { fatal: true, ignoreBOM: false })`).
- **Server-derived object keys:** Generate keys on the server (`${user.id}/${crypto.randomUUID()}.${ext}`). Never allow caller-controlled R2 paths or `..` traversal.
- **Scoped private reads:** Verify `key.startsWith(`${user.id}/`)` before calling `readObject` (`packages/cloud/src/r2.ts`). Return `403` otherwise.
- **Strict download headers:** Set `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`. Return `ArrayBuffer` (`StoredObject`) cleanly so Worker `ReadableStream` never leaks into `api/rpc` frontend types.
- **Tests required:** Assert spoofed MIME rejection (`415`/`400`), cross-user `403`, and `Cache-Control: private, no-store` in `apps/api/test/`.
