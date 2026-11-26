import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.toml" },
__IF_AUTH__
      miniflare: {
        bindings: {
          BETTER_AUTH_SECRET: "test-only-secret-not-for-production",
        },
      },
__ENDIF_AUTH__
    }),
  ],
});
