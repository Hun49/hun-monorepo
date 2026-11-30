# Pagination

Use the shared schema so the client and server agree:

```ts
// packages/shared/src/schemas/common.ts
paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
```

On the server:

```ts
.get("/", zValidator("query", paginationQuerySchema), async (c) => {
  const { limit, offset } = c.req.valid("query");
  const data = await listUserItems(c.get("db"), user.id, limit, offset);
  return c.json(listItemsResponseSchema.parse({ data }));
});
```

On the client:

```ts
await api.api.users.$get({ query: { limit: "20", offset: "0" } });
```

## Rules

- Always cap `limit`; the shared schema caps it at 100.
- Always order by a stable column before `offset` (the template uses `createdAt`).
- Keep DB pagination in `packages/db/src/queries.ts`.
- For large tables, prefer cursor pagination over offset and document the change here.
