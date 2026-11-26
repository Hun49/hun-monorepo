# R2 uploads

The bucket is bound as `BUCKET` in `wrangler.toml`. Local development uses Wrangler's local R2; no cloud resource is needed until deploy.

## Key convention

```text
<user-id>/<yyyy-mm>/<random-uuid>.<ext>
```

- Build the key on the server from the session user id.
- Never use the client-supplied filename as a key.
- Validate with `/^[a-zA-Z0-9/_. -]{1,200}$/`.

## Content types

Allowlist only: `image/png`, `image/jpeg`, `image/webp`, `text/plain`. Add a type only with a validation test.

## Size limit

The request schema caps base64 bodies at 1 MB. If you need larger files, add a presigned direct upload to R2 and validate on the server — do not simply raise the Worker body limit.

## Reading objects

Always handle the `null` return from `BUCKET.get(key)`. Set `Cache-Control` for public reads and never serve user-controlled HTML from the app origin.
