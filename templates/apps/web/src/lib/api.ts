import type { AppType } from "api/rpc";
import { hc } from "hono/client";

const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export const api = hc<AppType>(baseUrl, {
  init: { credentials: "include" },
});
