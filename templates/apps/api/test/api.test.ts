import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

__IF_AUTH__
async function signUpCookie(email: string, name: string, ip: string): Promise<string> {
  const response = await app.request(
    "http://localhost/api/auth/sign-up/email",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
        "cf-connecting-ip": ip,
      },
      body: JSON.stringify({ email, password: "supersecretpassword123", name }),
    },
    env,
  );
  expect(response.status).toBe(200);
  const rawCookie = response.headers.get("set-cookie");
  expect(rawCookie).toBeTruthy();
  return (rawCookie ?? "").split(";")[0] ?? "";
}
__ENDIF_AUTH__

describe("health & security headers", () => {
  it("reports the D1 binding state and sets X-Request-Id", async () => {
    const response = await app.request(
      "http://localhost/api/health",
      { headers: { "X-Request-Id": "req-test-123" } },
      env,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Request-Id")).toBe("req-test-123");
    expect(await response.json()).toMatchObject({
      status: "ok",
      db: true,
      requestId: "req-test-123",
    });
  });

  it("rejects disallowed origins and blocks localhost in production", async () => {
    const evil = await app.request(
      "http://localhost/api/health",
      { headers: { Origin: "https://evil.example" } },
      env,
    );
    expect(evil.status).toBe(403);

    const prodLocalhost = await app.request(
      "http://localhost/api/health",
      { headers: { Origin: "http://localhost:5173" } },
      { ...env, ENVIRONMENT: "production", APP_URL: "https://app.example.com" },
    );
    expect(prodLocalhost.status).toBe(403);
  });
});

__IF_AUTH__
describe("authorization & user-scoped items", () => {
  it("rejects anonymous access to protected routes", async () => {
    const meResponse = await app.request("http://localhost/api/me", {}, env);
    expect(meResponse.status).toBe(401);

    const itemsResponse = await app.request("http://localhost/api/items", {}, env);
    expect(itemsResponse.status).toBe(401);
  });

  it("isolates items per authenticated user", async () => {
    const cookieA = await signUpCookie(
      `user-a-${Date.now()}@example.com`,
      "User A",
      "198.51.100.1",
    );
    const cookieB = await signUpCookie(
      `user-b-${Date.now()}@example.com`,
      "User B",
      "198.51.100.2",
    );

    const meRes = await app.request(
      "http://localhost/api/me",
      { headers: { Cookie: cookieA } },
      env,
    );
    expect(meRes.status).toBe(200);
    expect(await meRes.json()).toMatchObject({ user: { name: "User A" } });

    const createRes = await app.request(
      "http://localhost/api/items",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://localhost:5173",
          Cookie: cookieA,
        },
        body: JSON.stringify({ title: "Private Note", note: "Only for A" }),
      },
      env,
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { id: string };

    const listB = await app.request(
      "http://localhost/api/items",
      { headers: { Cookie: cookieB } },
      env,
    );
    expect(listB.status).toBe(200);
    expect((await listB.json()) as { data: unknown[] }).toEqual({ data: [] });

    const deleteByB = await app.request(
      `http://localhost/api/items/${created.id}`,
      {
        method: "DELETE",
        headers: { Origin: "http://localhost:5173", Cookie: cookieB },
      },
      env,
    );
    expect(deleteByB.status).toBe(404);
  });

  it("enforces D1-backed rate limiting on repeated sign-up requests", async () => {
    const ip = "198.51.100.99";
    let hit429 = false;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const response = await app.request(
        "http://localhost/api/auth/sign-up/email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: "http://localhost:5173",
            "cf-connecting-ip": ip,
          },
          body: JSON.stringify({
            email: `rl-${attempt}-${Date.now()}@example.com`,
            password: "supersecretpassword123",
            name: "Rate Limit Test",
          }),
        },
        env,
      );
      if (response.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);
  });
});
__ENDIF_AUTH__

__IF_R2__
describe("uploads", () => {
  it("rejects spoofed PNG magic bytes and enforces private scoped access", async () => {
__IF_AUTH__
    const cookieA = await signUpCookie(
      `up-a-${Date.now()}@example.com`,
      "Upload A",
      "198.51.100.3",
    );
    const cookieB = await signUpCookie(
      `up-b-${Date.now()}@example.com`,
      "Upload B",
      "198.51.100.4",
    );
    const headersA: Record<string, string> = { Origin: "http://localhost:5173", Cookie: cookieA };
    const headersB: Record<string, string> = { Origin: "http://localhost:5173", Cookie: cookieB };
__ENDIF_AUTH__
__IF_NOT_AUTH__
    const headersA: Record<string, string> = { Origin: "http://localhost:5173" };
__ENDIF_NOT_AUTH__

    const badForm = new FormData();
    badForm.set(
      "file",
      new File([new Uint8Array([1, 2, 3, 4])], "fake.png", { type: "image/png" }),
    );
    const spoofed = await app.request(
      "http://localhost/api/uploads",
      { method: "POST", headers: headersA, body: badForm },
      env,
    );
    expect(spoofed.status).toBe(415);

    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const okForm = new FormData();
    okForm.set("file", new File([pngHeader], "ok.png", { type: "image/png" }));
    const uploaded = await app.request(
      "http://localhost/api/uploads",
      { method: "POST", headers: headersA, body: okForm },
      env,
    );
    expect(uploaded.status).toBe(201);
    const { key } = (await uploaded.json()) as { key: string };

    const fetched = await app.request(
      `http://localhost/api/uploads?key=${encodeURIComponent(key)}`,
      { headers: headersA },
      env,
    );
    expect(fetched.status).toBe(200);
    expect(fetched.headers.get("Cache-Control")).toBe("private, no-store");
    expect(fetched.headers.get("X-Content-Type-Options")).toBe("nosniff");

__IF_AUTH__
    const forbiddenFetch = await app.request(
      `http://localhost/api/uploads?key=${encodeURIComponent(key)}`,
      { headers: headersB },
      env,
    );
    expect(forbiddenFetch.status).toBe(403);
__ENDIF_AUTH__
  });
});
__ENDIF_R2__

__IF_KV__
describe("kv cache", () => {
  it("isolates cache entries by authenticated owner", async () => {
__IF_AUTH__
    const cookieA = await signUpCookie(`kv-a-${Date.now()}@example.com`, "KV A", "198.51.100.5");
    const cookieB = await signUpCookie(`kv-b-${Date.now()}@example.com`, "KV B", "198.51.100.6");
    const headersA: Record<string, string> = {
      "Content-Type": "application/json",
      Origin: "http://localhost:5173",
      Cookie: cookieA,
    };
    const headersB: Record<string, string> = { Origin: "http://localhost:5173", Cookie: cookieB };
__ENDIF_AUTH__
__IF_NOT_AUTH__
    const headersA: Record<string, string> = {
      "Content-Type": "application/json",
      Origin: "http://localhost:5173",
    };
__ENDIF_NOT_AUTH__

    const putRes = await app.request(
      "http://localhost/api/cloud/cache/prefs",
      { method: "PUT", headers: headersA, body: JSON.stringify({ value: { theme: "dark" } }) },
      env,
    );
    expect(putRes.status).toBe(200);

    const getA = await app.request(
      "http://localhost/api/cloud/cache/prefs",
      { headers: headersA },
      env,
    );
    expect(getA.status).toBe(200);
    expect(await getA.json()).toEqual({ value: { theme: "dark" } });

__IF_AUTH__
    const getB = await app.request(
      "http://localhost/api/cloud/cache/prefs",
      { headers: headersB },
      env,
    );
    expect(getB.status).toBe(404);
__ENDIF_AUTH__
  });
});
__ENDIF_KV__

__IF_DURABLE__
describe("durable counter", () => {
  it("reads without mutating and increments only on POST", async () => {
__IF_AUTH__
    const cookie = await signUpCookie(
      `do-${Date.now()}@example.com`,
      "Counter User",
      "198.51.100.7",
    );
    const headers: Record<string, string> = { Origin: "http://localhost:5173", Cookie: cookie };
__ENDIF_AUTH__
__IF_NOT_AUTH__
    const headers: Record<string, string> = { Origin: "http://localhost:5173" };
__ENDIF_NOT_AUTH__

    const initial = await app.request("http://localhost/api/cloud/counter/demo", { headers }, env);
    expect(initial.status).toBe(200);
    expect(await initial.json()).toEqual({ value: 0 });

    const inc = await app.request(
      "http://localhost/api/cloud/counter/demo/increment",
      { method: "POST", headers },
      env,
    );
    expect(inc.status).toBe(200);
    expect(await inc.json()).toEqual({ value: 1 });
  });
});
__ENDIF_DURABLE__
