import type { AppType } from "api/rpc";
import { hc } from "hono/client";

const baseURL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export const api = hc<AppType>(baseURL, {
  init: { credentials: "include" },
});
