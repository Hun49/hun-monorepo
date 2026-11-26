import { hc } from "hono/client";
import type { AppType } from "../../../api/src/index.js";

const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export const api = hc<AppType>(baseUrl, {
  init: { credentials: "include" },
});
