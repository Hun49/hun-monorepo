import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { schema } from "../src/index.js";

describe("@repo/db schema", () => {
  it("defines indexed user-owned items and D1 rate limit tables", () => {
    const itemConfig = getTableConfig(schema.item);
    expect(itemConfig.name).toBe("item");
    expect(itemConfig.columns.map((col) => col.name)).toContain("user_id");
    expect(itemConfig.indexes.map((idx) => idx.config.name)).toContain("item_user_id_idx");

    expect(getTableConfig(schema.rateLimit).name).toBe("rate_limit");
    expect(getTableConfig(schema.verification).indexes.map((idx) => idx.config.name)).toContain(
      "verification_identifier_idx",
    );
  });
});
