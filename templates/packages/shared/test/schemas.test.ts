import { describe, expect, it } from "vitest";
import {
  apiErrorSchema,
  cacheKeyParamSchema,
  createItemSchema,
  healthResponseSchema,
  itemParamsSchema,
  meResponseSchema,
  paginationQuerySchema,
  uploadKeyQuerySchema,
} from "../src/index.js";

describe("@repo/shared schemas", () => {
  it("applies safe defaults and bounds to pagination queries", () => {
    expect(paginationQuerySchema.parse({})).toEqual({ limit: 20, offset: 0 });
    expect(() => paginationQuerySchema.parse({ limit: 101 })).toThrow();
    expect(() => paginationQuerySchema.parse({ offset: -1 })).toThrow();
  });

  it("validates health and structured API error envelopes", () => {
    expect(
      healthResponseSchema.parse({ status: "ok", db: true, requestId: "req-1" }),
    ).toMatchObject({ status: "ok", db: true });
    expect(
      apiErrorSchema.parse({
        error: { code: "BAD_REQUEST", message: "Invalid input", requestId: "req-2" },
      }),
    ).toBeDefined();
  });

  it("enforces item, profile, cache key, and traversal-safe upload constraints", () => {
    expect(createItemSchema.parse({ title: "  Clean note  " })).toEqual({
      title: "Clean note",
      note: "",
    });
    expect(() => createItemSchema.parse({ title: "   " })).toThrow();
    expect(() => itemParamsSchema.parse({ id: "bad/id" })).toThrow();
    expect(
      meResponseSchema.parse({ user: { id: "u1", name: "Alex", email: "alex@example.com" } }),
    ).toBeDefined();
    expect(cacheKeyParamSchema.parse({ key: "prefs:v1" })).toEqual({ key: "prefs:v1" });
    expect(() => uploadKeyQuerySchema.parse({ key: "../secret.txt" })).toThrow();
    expect(() => uploadKeyQuerySchema.parse({ key: "/etc/passwd" })).toThrow();
  });
});
