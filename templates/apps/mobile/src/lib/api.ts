import { hc } from "hono/client";
import type { AppType } from "../../../api/src/app.js";

const baseURL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export const api = hc<AppType>(baseURL, {
  init: { credentials: "include" },
});
