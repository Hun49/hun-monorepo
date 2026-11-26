# Errors

## Server

- Use the helpers in `apps/api/src/lib/errors.ts`: `badRequest`, `unauthorized`, `notFound`.
- `AppError` carries a stable machine code (`BAD_REQUEST`, `UNAUTHORIZED`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`).
- HTTP exceptions from Hono and Better Auth are converted by `onError` in `apps/api/src/middleware/error.ts`.
- Unhandled errors are logged as structured JSON with `requestId`; the client only ever sees a generic message.
- Never include a stack trace, SQL statement, or internal path in a response.

## Client

```ts
const response = await api.api.users.$get();
if (!response.ok) {
  const body = await response.json();
  // body.error.code and body.error.requestId are safe to display
}
```

Show `requestId` in error UI when possible — it makes support and log correlation trivial.

## Adding an error code

1. Extend `ErrorCode` in `apps/api/src/lib/errors.ts`.
2. Add a helper with a fixed status.
3. Add a test asserting the response shape and status.
4. Update this recipe if clients need special handling.
