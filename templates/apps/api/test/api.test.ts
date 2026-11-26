import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("health", () => {
  it("reports the D1 binding state", async () => {
    const response = await app.request("http://localhost/api/health", {}, env);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok", db: true });
  });
});

__IF_AUTH__
describe("authorization", () => {
  it("rejects anonymous user listing", async () => {
    const response = await app.request("http://localhost/api/users", {}, env);
    expect(response.status).toBe(401);
  });
});
__ENDIF_AUTH__
