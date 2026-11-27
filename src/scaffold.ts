import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setupCloudResources } from "./cloud.js";
import type { Flags } from "./render.js";
import type { Options } from "./options.js";
import { copyTemplate, fileExists } from "./render.js";
import { findUnresolvedTokens } from "./verify.js";

export interface ScaffoldResult {
  files: string[];
  targetDir: string;
  cloudResults: { label: string; ok: boolean; detail: string }[];
}

export function templateRoot(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, "..", "templates");
}

function run(command: string, args: string[], cwd: string): void {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status ?? "unknown"}`);
  }
}

export async function scaffold(options: Options): Promise<ScaffoldResult> {
  const source = templateRoot();
  if (!(await fileExists(join(source, "package.json")))) {
    throw new Error(`Template not found at ${source}. The published package must include templates/.`);
  }

  if (!options.dryRun) {
    if (await fileExists(options.targetDir)) {
      const existing = await readdir(options.targetDir);
      if (existing.length > 0) {
        throw new Error(`Target directory is not empty: ${options.targetDir}`);
      }
    }
    await mkdir(options.targetDir, { recursive: true });
  }

  const tokens: Record<string, string> = {
    PROJECT_NAME: options.projectName,
    PROJECT_NAME_TITLE: options.projectName
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
    GITHUB_USER: "Hun49",
    NPM_SCOPE: "@hun49",
    YEAR: String(new Date().getFullYear()),
  };

  const has = (feature: string): boolean => options.features.includes(feature as never);
  const flags: Flags = {
    WEB: options.target !== "mobile",
    MOBILE: options.target !== "web",
    AUTH: has("auth"),
    R2: has("r2"),
    KV: has("kv"),
    QUEUES: has("queues"),
    DURABLE: has("durable"),
    TELEGRAM: has("telegram"),
    E2E: has("e2e"),
    SECURITY: has("security"),
    DEPLOY: has("deploy"),
    CLOUD: has("r2") || has("kv") || has("queues") || has("durable"),
    KV_QUEUE: has("kv") || has("queues"),
    CLOUD_ROUTE: has("kv") || has("queues") || has("durable"),
    NOT_AUTH: !has("auth"),
    NOT_TELEGRAM: !has("telegram"),
  };

  const skipPaths = new Set<string>();
  if (!flags.WEB) skipPaths.add("apps/web");
  if (!flags.MOBILE) skipPaths.add("apps/mobile");
  if (!flags.AUTH) {
    skipPaths.add("packages/auth");
    skipPaths.add("apps/api/src/middleware/auth.ts");
    skipPaths.add("apps/api/src/routes/users.ts");
    skipPaths.add("apps/web/src/features/auth");
    skipPaths.add("apps/web/src/features/users");
    skipPaths.add("apps/web/src/lib/auth-client.ts");
  }
  if (!flags.R2) skipPaths.add("apps/api/src/routes/uploads.ts");
  if (!flags.CLOUD) skipPaths.add("packages/cloud");
  if (!flags.KV_QUEUE && !flags.DURABLE) skipPaths.add("apps/api/src/routes/cloud.ts");
  if (!flags.E2E) {
    skipPaths.add("apps/web/e2e");
    skipPaths.add("apps/web/playwright.config.ts");
  }
  if (!flags.SECURITY) {
    skipPaths.add("infra/security");
    skipPaths.add(".github/workflows/security.yml");
    skipPaths.add(".secretlintrc.json");
  }
  if (!flags.DEPLOY) skipPaths.add(".github/workflows/deploy.yml");

  const files = await copyTemplate(source, options.targetDir, tokens, {
    dryRun: options.dryRun,
    flags,
    shouldSkip: (path) => {
      for (const skip of skipPaths) {
        if (path === skip || path.startsWith(`${skip}/`)) return true;
      }
      return false;
    },
  });

  if (options.dryRun) {
    return { files, targetDir: options.targetDir, cloudResults: [] };
  }

  const unresolved = await findUnresolvedTokens(options.targetDir, files);
  if (unresolved.length > 0) {
    throw new Error(`Unresolved template tokens:\n${unresolved.join("\n")}`);
  }

  const devVars = `BETTER_AUTH_SECRET="${randomBytes(32).toString("base64url")}"\n`;
  await mkdir(join(options.targetDir, "apps", "api"), { recursive: true });
  await writeFile(join(options.targetDir, "apps", "api", ".dev.vars"), devVars, "utf8");
  await writeFile(join(options.targetDir, ".dev.vars"), devVars, "utf8");

  if (options.git) {
    run("git", ["init", "-q"], options.targetDir);
  }
  if (options.install) {
    run("pnpm", ["install"], options.targetDir);
  }
  if (!options.dryRun) {
    await writeFile(
      join(options.targetDir, ".env"),
      `VITE_API_URL="http://localhost:8787"\n`,
      "utf8",
    );
    if (flags.MOBILE) {
      await mkdir(join(options.targetDir, "apps", "mobile"), { recursive: true });
      await writeFile(
        join(options.targetDir, "apps", "mobile", ".env"),
        `EXPO_PUBLIC_API_URL="http://localhost:8787"\n`,
        "utf8",
      );
    }
  }

  let cloudResults: Awaited<ReturnType<typeof setupCloudResources>> = [];
  if (options.cloudCreate && !options.dryRun) {
    cloudResults = await setupCloudResources(options);
  }

  if (options.skills && !options.dryRun) {
    const skillPackages = [
      "miqdadbadjuber/anti-slop@antislop",
      "miqdadbadjuber/anti-slop@antislop-code",
      "mengto/skills@no-ai-design-slop",
      "better-auth/skills@better-auth-security-best-practices",
      "openai/skills@security-best-practices",
      "wshobson/agents@nodejs-backend-patterns",
      "vercel-labs/agent-skills@vercel-react-best-practices",
    ];
    for (const skill of skillPackages) {
      run("npx", ["-y", "skills", "add", skill, "-p", "-y"], options.targetDir);
    }
  }
  if (options.git) {
    run("git", ["add", "-A"], options.targetDir);
    run(
      "git",
      ["-c", "user.name=Hun Monorepo", "-c", "user.email=starter@local", "commit", "-q", "-m", "chore: initial scaffold"],
      options.targetDir,
    );
  }

  return { files, targetDir: options.targetDir, cloudResults };
}
