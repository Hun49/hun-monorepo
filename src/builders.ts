import type { Options } from "./options.js";
import type { Flags } from "./render.js";

export interface GeneratedFile {
  path: string;
  content: string;
}

const CATALOG: Record<string, string> = {
  "@better-auth/drizzle-adapter": "^1.7.28",
  "@better-auth/expo": "^1.7.28",
  "@cloudflare/workers-types": "^5.20261125.1",
  "@types/node": "^24.0.0",
  "@types/react": "^19.3.3",
  "@types/react-dom": "^19.3.0",
  "better-auth": "^1.7.28",
  "better-auth-telegram": "^3.2.2",
  hono: "^4.13.22",
  "lucide-react": "^1.81.0",
  react: "^19.3.1",
  "react-dom": "^19.3.1",
  tailwindcss: "^4.3.5",
  typescript: "^5.9.3",
  vitest: "^4.1.9",
  wrangler: "^4.168.0",
  zod: "^4.6.7",
};

function sortRecord(record: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(record).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
}

function formatJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function buildRootPackageJson(options: Options, flags: Flags): string {
  const scripts: Record<string, string> = {
    dev: "turbo run dev",
    build: "turbo run build",
    typecheck: "turbo run typecheck",
    lint: "oxlint .",
    "lint:fix": "oxlint --fix . && oxfmt --write .",
    format: "oxfmt --write .",
    "format:check": "oxfmt --check .",
    test: "turbo run test",
    ...(flags.WEB_E2E
      ? { "test:e2e": "playwright test --config apps/web/playwright.config.ts" }
      : {}),
    verify: "pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build",
    ...(options.skills ? { skills: "npx -y skills install --frozen-lockfile --force" } : {}),
    "db:generate": "pnpm --filter @repo/db db:generate",
    "db:migrate:local": `wrangler d1 migrations apply ${options.projectName}-db --local --config apps/api/wrangler.toml`,
    "db:migrate:remote": `wrangler d1 migrations apply ${options.projectName}-db --remote --config apps/api/wrangler.toml`,
    "db:seed:local": `wrangler d1 execute ${options.projectName}-db --local --config apps/api/wrangler.toml --file=packages/db/seed.sql`,
    "db:studio": "pnpm --filter @repo/db db:studio",
    "theme:sync": "node packages/theme/src/sync.mjs",
    "cf-typegen":
      "wrangler types --config apps/api/wrangler.toml apps/api/worker-configuration.d.ts",
    "deploy:staging": "pnpm --filter api deploy:staging",
    ...(flags.WEB ? { "deploy:web": "pnpm --filter web deploy" } : {}),
    deploy: "pnpm --filter api deploy",
  };

  const devDependencies: Record<string, string> = {
    "@cloudflare/workers-types": "catalog:",
    "@types/node": "catalog:",
    lefthook: "^2.2.4",
    oxfmt: "^0.80.0",
    oxlint: "^1.95.0",
    turbo: "^2.11.13",
    typescript: "catalog:",
    wrangler: "catalog:",
    ...(flags.WEB_E2E ? { "@playwright/test": "^1.65.1" } : {}),
    ...(flags.SECURITY ? { secretlint: "^14.1.0" } : {}),
  };

  return formatJson({
    name: options.projectName,
    version: "0.1.0",
    private: true,
    license: options.license === "mit" ? "MIT" : "UNLICENSED",
    author: options.owner,
    scripts,
    devDependencies: sortRecord(devDependencies),
    engines: { node: ">=22.14.0" },
    packageManager: "pnpm@11.21.0",
  });
}

function buildWorkspaceYaml(): string {
  const catalogLines = Object.entries(CATALOG)
    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([pkg, version]) => `  "${pkg}": "${version}"`);

  return [
    "packages:",
    '  - "apps/*"',
    '  - "packages/*"',
    "",
    "catalog:",
    ...catalogLines,
    "",
    "allowBuilds:",
    '  "@biomejs/biome": true',
    '  "@cloudflare/workerd": true',
    "  workerd: true",
    "  esbuild: true",
    "  lefthook: true",
    "",
  ].join("\n");
}

function buildRootTsconfig(flags: Flags): string {
  const references = [
    ...(flags.WEB ? [{ path: "./apps/web" }] : []),
    ...(flags.MOBILE ? [{ path: "./apps/mobile" }] : []),
    { path: "./apps/api" },
    { path: "./packages/db" },
    ...(flags.WEB ? [{ path: "./packages/ui" }] : []),
    ...(flags.AUTH ? [{ path: "./packages/auth" }] : []),
    ...(flags.CLOUD ? [{ path: "./packages/cloud" }] : []),
    { path: "./packages/shared" },
    { path: "./packages/theme" },
  ];

  return formatJson({
    extends: "./tsconfig.base.json",
    files: [],
    references,
  });
}

function buildLicense(options: Options): string {
  const year = String(new Date().getFullYear());
  if (options.license === "proprietary") {
    return [
      `Copyright (c) ${year} ${options.owner}. All rights reserved.`,
      "",
      "This software and associated files are proprietary and confidential.",
      "Unauthorized copying, modification, distribution, or use is strictly prohibited.",
      "",
    ].join("\n");
  }

  return [
    "MIT License",
    "",
    `Copyright (c) ${year} ${options.owner}`,
    "",
    "Permission is hereby granted, free of charge, to any person obtaining a copy",
    'of this software and associated documentation files (the "Software"), to deal',
    "in the Software without restriction, including without limitation the rights",
    "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
    "copies of the Software, and to permit persons to whom the Software is",
    "furnished to do so, subject to the following conditions:",
    "",
    "The above copyright notice and this permission notice shall be included in all",
    "copies or substantial portions of the Software.",
    "",
    'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
    "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
    "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
    "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
    "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
    "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE",
    "SOFTWARE.",
    "",
  ].join("\n");
}

function buildApiPackageJson(flags: Flags): string {
  const dependencies: Record<string, string> = {
    "@hono/zod-validator": "^0.9.1",
    "@repo/db": "workspace:*",
    "@repo/shared": "workspace:*",
    hono: "catalog:",
    zod: "catalog:",
    ...(flags.AUTH ? { "@repo/auth": "workspace:*" } : {}),
    ...(flags.CLOUD ? { "@repo/cloud": "workspace:*" } : {}),
  };

  const devDependencies: Record<string, string> = {
    "@cloudflare/vitest-plugin": "^1.9.2",
    "@cloudflare/workers-types": "catalog:",
    typescript: "catalog:",
    vitest: "catalog:",
    wrangler: "catalog:",
  };

  return formatJson({
    name: "api",
    version: "0.0.0",
    private: true,
    type: "module",
    exports: {
      "./rpc": "./src/rpc.ts",
    },
    scripts: {
      dev: "wrangler dev --port 8787",
      build: "tsc --noEmit",
      typecheck: "tsc --noEmit",
      test: "vitest run",
      deploy: "wrangler deploy",
      "deploy:staging": "wrangler deploy --env staging",
    },
    dependencies: sortRecord(dependencies),
    devDependencies: sortRecord(devDependencies),
  });
}

function buildWebPackageJson(options: Options, flags: Flags): string {
  const dependencies: Record<string, string> = {
    "@repo/shared": "workspace:*",
    "@repo/ui": "workspace:*",
    "@tanstack/react-form": "^1.33.6",
    "@tanstack/react-query": "^5.108.4",
    "@tanstack/react-router": "^1.170.46",
    "@tanstack/react-table": "^9.3.1",
    hono: "catalog:",
    "lucide-react": "catalog:",
    react: "catalog:",
    "react-dom": "catalog:",
    zod: "catalog:",
    zustand: "^5.1.0",
    ...(flags.AUTH ? { "better-auth": "catalog:" } : {}),
    ...(flags.TELEGRAM ? { "better-auth-telegram": "catalog:" } : {}),
  };

  const devDependencies: Record<string, string> = {
    "@tailwindcss/vite": "^4.3.5",
    "@types/node": "catalog:",
    "@types/react": "catalog:",
    "@types/react-dom": "catalog:",
    "@vitejs/plugin-react": "^6.3.0",
    api: "workspace:*",
    tailwindcss: "catalog:",
    typescript: "catalog:",
    vite: "^8.3.8",
    vitest: "catalog:",
    wrangler: "catalog:",
  };

  return formatJson({
    name: "web",
    version: "0.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: "vite --host 0.0.0.0 --port 5173",
      build: "tsc --noEmit && vite build",
      typecheck: "tsc --noEmit",
      test: "vitest run --passWithNoTests",
      deploy: `wrangler pages deploy dist --project-name=${options.projectName}`,
      "deploy:staging": `wrangler pages deploy dist --project-name=${options.projectName}-staging --branch=main`,
    },
    dependencies: sortRecord(dependencies),
    devDependencies: sortRecord(devDependencies),
  });
}

function buildMobilePackageJson(): string {
  return formatJson({
    name: "mobile",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "expo-router/entry",
    scripts: {
      dev: "expo start",
      start: "expo start",
      ios: "expo start --ios",
      android: "expo start --android",
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
    },
    dependencies: sortRecord({
      "@better-auth/expo": "catalog:",
      "@repo/shared": "workspace:*",
      "better-auth": "catalog:",
      expo: "~58.1.0",
      "expo-constants": "~58.0.16",
      "expo-linking": "~58.0.17",
      "expo-network": "~58.0.6",
      "expo-router": "~58.0.33",
      "expo-secure-store": "~58.0.3",
      "expo-web-browser": "~58.1.0",
      hono: "catalog:",
      "lucide-react-native": "^0.468.0",
      react: "catalog:",
      "react-native": "0.88.1",
      tailwindcss: "catalog:",
      uniwind: "^1.14.0",
      zod: "catalog:",
    }),
    devDependencies: sortRecord({
      "@types/react": "catalog:",
      api: "workspace:*",
      typescript: "catalog:",
    }),
  });
}

function buildAuthPackageJson(flags: Flags): string {
  return formatJson({
    name: "@repo/auth",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: { ".": "./src/index.ts" },
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run --passWithNoTests",
    },
    dependencies: sortRecord({
      "@better-auth/drizzle-adapter": "catalog:",
      "@repo/db": "workspace:*",
      "better-auth": "catalog:",
      ...(flags.MOBILE ? { "@better-auth/expo": "catalog:" } : {}),
      ...(flags.TELEGRAM ? { "better-auth-telegram": "catalog:" } : {}),
    }),
    devDependencies: sortRecord({
      "@cloudflare/workers-types": "catalog:",
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildCloudPackageJson(flags: Flags): string {
  const exportsMap: Record<string, string> = {
    ".": "./src/index.ts",
    ...(flags.R2 ? { "./r2": "./src/r2.ts" } : {}),
    ...(flags.KV ? { "./kv": "./src/kv.ts" } : {}),
    ...(flags.QUEUES ? { "./queue": "./src/queue.ts" } : {}),
    ...(flags.DURABLE ? { "./durable": "./src/durable.ts" } : {}),
  };

  return formatJson({
    name: "@repo/cloud",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: exportsMap,
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run --passWithNoTests",
    },
    devDependencies: sortRecord({
      "@cloudflare/workers-types": "catalog:",
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildDbPackageJson(): string {
  return formatJson({
    name: "@repo/db",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: {
      ".": "./src/index.ts",
      "./client": "./src/client.ts",
      "./schema": "./src/schema/index.ts",
    },
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run",
      "db:generate": "drizzle-kit generate",
      "db:studio": "drizzle-kit studio",
    },
    dependencies: {
      "drizzle-orm": "^0.45.4",
    },
    devDependencies: sortRecord({
      "@cloudflare/workers-types": "catalog:",
      "drizzle-kit": "^0.31.11",
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildSharedPackageJson(): string {
  return formatJson({
    name: "@repo/shared",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: {
      ".": "./src/index.ts",
      "./schemas": "./src/schemas/index.ts",
    },
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run",
    },
    dependencies: {
      zod: "catalog:",
    },
    devDependencies: sortRecord({
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildThemePackageJson(): string {
  return formatJson({
    name: "@repo/theme",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: {
      ".": "./src/index.ts",
      "./tokens.json": "./tokens.json",
    },
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run",
    },
    devDependencies: sortRecord({
      "@types/node": "catalog:",
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildUiPackageJson(): string {
  return formatJson({
    name: "@repo/ui",
    version: "0.0.0",
    private: true,
    type: "module",
    main: "./src/index.ts",
    types: "./src/index.ts",
    exports: {
      ".": "./src/index.ts",
      "./lib/utils": "./src/lib/utils.ts",
    },
    scripts: {
      typecheck: "tsc --noEmit",
      build: "tsc --noEmit",
      test: "vitest run",
    },
    dependencies: sortRecord({
      "class-variance-authority": "^0.7.1",
      clsx: "^2.1.1",
      "lucide-react": "catalog:",
      react: "catalog:",
      "tailwind-merge": "^3.7.1",
    }),
    devDependencies: sortRecord({
      "@types/react": "catalog:",
      "@types/react-dom": "catalog:",
      "react-dom": "catalog:",
      typescript: "catalog:",
      vitest: "catalog:",
    }),
  });
}

function buildMigrationsJournal(flags: Flags): string {
  const entries = [
    {
      idx: 0,
      version: "6",
      when: 1796032582657,
      tag: "0000_dusty_ink",
      breakpoints: true,
    },
    ...(flags.TELEGRAM
      ? [
          {
            idx: 1,
            version: "6",
            when: 1796032610198,
            tag: "0001_giant_reavers",
            breakpoints: true,
          },
        ]
      : []),
  ];

  return formatJson({
    version: "7",
    dialect: "sqlite",
    entries,
  });
}

function buildCloudRoute(flags: Flags): string {
  const sharedImports: string[] = [];
  if (flags.KV) sharedImports.push("cacheKeyParamSchema", "cacheValueSchema");
  if (flags.DURABLE) sharedImports.push("counterIdParamSchema");
  if (flags.QUEUES) sharedImports.push("queueJobSchema");
  const sortedSharedImports = sharedImports.toSorted();

  const lines: string[] = ['import { zValidator } from "@hono/zod-validator";'];
  if (flags.KV) lines.push('import { getJson, setJson } from "@repo/cloud/kv";');
  if (sortedSharedImports.length > 0) {
    const single = `import { ${sortedSharedImports.join(", ")} } from "@repo/shared";`;
    if (single.length <= 100) {
      lines.push(single);
    } else {
      lines.push("import {");
      for (const sym of sortedSharedImports) lines.push(`  ${sym},`);
      lines.push('} from "@repo/shared";');
    }
  }
  lines.push('import { Hono } from "hono";');
  if (flags.KV_DURABLE) lines.push('import type { Context } from "hono";');
  if (flags.KV) lines.push('import { notFound } from "../lib/errors.js";');
  if (flags.AUTH) lines.push('import { requireAuth } from "../middleware/auth.js";');
  lines.push('import type { AppEnv } from "../types.js";');

  if (flags.DURABLE) {
    lines.push(
      "",
      "interface CounterStub {",
      "  increment(amount?: number): Promise<number>;",
      "  value(): Promise<number>;",
      "}",
    );
  }

  if (flags.KV_DURABLE) {
    const ownerExpr = flags.AUTH ? 'c.get("session").user.id' : '"public"';
    lines.push(
      "",
      "function scopedName(c: Context<AppEnv>, key: string): string {",
      `  const owner = ${ownerExpr};`,
      "  return `${owner}:${key}`;",
      "}",
    );
  }

  const chain: string[] = ["export const cloud = new Hono<AppEnv>()"];
  if (flags.AUTH) {
    chain.push('  .use("*", requireAuth)');
  }
  if (flags.QUEUES) {
    chain.push(
      '  .post("/jobs", zValidator("json", queueJobSchema), async (c) => {',
      '    await c.env.QUEUE.send(c.req.valid("json"));',
      "    return c.json({ queued: true }, 202);",
      "  })",
    );
  }
  if (flags.KV) {
    chain.push(
      '  .get("/cache/:key", zValidator("param", cacheKeyParamSchema), async (c) => {',
      '    const { key } = c.req.valid("param");',
      "    const value = await getJson(c.env.KV, scopedName(c, key));",
      '    if (value === null) throw notFound("Cache entry not found");',
      "    return c.json({ value });",
      "  })",
      "  .put(",
      '    "/cache/:key",',
      '    zValidator("param", cacheKeyParamSchema),',
      '    zValidator("json", cacheValueSchema),',
      "    async (c) => {",
      '      const { key } = c.req.valid("param");',
      '      const { value, ttl } = c.req.valid("json");',
      "      await setJson(c.env.KV, scopedName(c, key), value, ttl);",
      "      return c.json({ ok: true });",
      "    },",
      "  )",
    );
  }
  if (flags.DURABLE) {
    chain.push(
      '  .get("/counter/:id", zValidator("param", counterIdParamSchema), async (c) => {',
      '    const { id: counterKey } = c.req.valid("param");',
      "    const id = c.env.COUNTER.idFromName(scopedName(c, counterKey));",
      "    const stub = c.env.COUNTER.get(id) as unknown as CounterStub;",
      "    return c.json({ value: await stub.value() });",
      "  })",
      '  .post("/counter/:id/increment", zValidator("param", counterIdParamSchema), async (c) => {',
      '    const { id: counterKey } = c.req.valid("param");',
      "    const id = c.env.COUNTER.idFromName(scopedName(c, counterKey));",
      "    const stub = c.env.COUNTER.get(id) as unknown as CounterStub;",
      "    return c.json({ value: await stub.increment() });",
      "  })",
    );
  }

  const last = chain.at(-1);
  if (last !== undefined) {
    chain[chain.length - 1] = `${last};`;
  }

  return `${lines.join("\n")}\n\n${chain.join("\n")}\n`;
}

export function buildGeneratedFiles(options: Options, flags: Flags): GeneratedFile[] {
  const generated: GeneratedFile[] = [
    { path: "package.json", content: buildRootPackageJson(options, flags) },
    { path: "pnpm-workspace.yaml", content: buildWorkspaceYaml() },
    { path: "tsconfig.json", content: buildRootTsconfig(flags) },
    { path: "LICENSE", content: buildLicense(options) },
    { path: "apps/api/package.json", content: buildApiPackageJson(flags) },
    { path: "packages/db/package.json", content: buildDbPackageJson() },
    { path: "packages/db/migrations/meta/_journal.json", content: buildMigrationsJournal(flags) },
    { path: "packages/shared/package.json", content: buildSharedPackageJson() },
    { path: "packages/theme/package.json", content: buildThemePackageJson() },
  ];

  if (flags.WEB) {
    generated.push({ path: "apps/web/package.json", content: buildWebPackageJson(options, flags) });
    generated.push({ path: "packages/ui/package.json", content: buildUiPackageJson() });
  }
  if (flags.MOBILE) {
    generated.push({ path: "apps/mobile/package.json", content: buildMobilePackageJson() });
  }
  if (flags.AUTH) {
    generated.push({ path: "packages/auth/package.json", content: buildAuthPackageJson(flags) });
  }
  if (flags.CLOUD) {
    generated.push({ path: "packages/cloud/package.json", content: buildCloudPackageJson(flags) });
  }
  if (flags.CLOUD_ROUTE) {
    generated.push({ path: "apps/api/src/routes/cloud.ts", content: buildCloudRoute(flags) });
  }

  return generated;
}
