# Recipe: Hardened R2 Private Uploads

Follow this flow in `apps/api/src/routes/uploads.ts` and `packages/cloud/src/r2.ts`:

1. **Enforce request ceiling:** Apply Hono `bodyLimit({ maxSize: MAX_UPLOAD_BYTES + 65_536 })` and parse `c.req.parseBody()` (`multipart/form-data`).
2. **Verify payload bytes, not headers:** Sniff PNG, JPEG, and WEBP magic bytes or run strict `new TextDecoder("utf-8", { fatal: true, ignoreBOM: false })` for plain text. Reject mismatches with `415`.
3. **Derive server-owned key:** Build `${user.id}/${crypto.randomUUID()}.${ext}` server-side. Never trust client filenames as storage paths.
4. **Enforce private access on read:** Validate `uploadKeyQuerySchema` (`..` and leading `/` rejected), confirm `key.startsWith(`${user.id}/`)` (`403` otherwise), and serve with:
   - `Content-Type: <detected>`
   - `Cache-Control: private, no-store`
   - `X-Content-Type-Options: nosniff`
5. **Keep RPC types portable:** `readObject` returns `StoredObject` (`{ body: ArrayBuffer, contentType, etag }`) so Workers `ReadableStream` never leaks into Web/Mobile `api/rpc` builds.
