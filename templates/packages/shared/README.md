# @repo/shared

Isomorphic Zod schemas and types used by web, mobile and API. No Node, Workers or React APIs.

## Usage

```ts
import { paginationQuerySchema, type User } from "@repo/shared";
```

Add new request/response schemas here so the client and server agree. Validate with `zValidator` on the server and reuse the same schema in forms. Keep this package dependency-light.
