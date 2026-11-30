import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildGeneratedFiles } from "./builders.js";
import { setupCloudResources } from "./cloud.js";
import { CliError, type Options } from "./options.js";
import { copyTemplate, fileExists, type Flags } from "./render.js";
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

function resolveExecutable(command: string): string {
  if (process.platform === "win32" && (command === "pnpm" || command === "npx")) {
    return `${command}.cmd`;
  }
  return command;
}

function assertToolAvailable(command: string, installHint: string): void {
  const probe = spawnSync(resolveExecutable(command), ["--version"], {
    encoding: "utf8",
    timeout: 5_000,
  });
  if (probe.error || probe.status !== 0) {
    throw new CliError(`"${command}" is required but was not found on PATH. ${installHint}`);
  }
}

function run(command: string, args: string[], cwd: string): void {
  const result = spawnSync(resolveExecutable(command), args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed with status ${result.status ?? "unknown"}`,
    );
  }
}

function readGitIdentity(cwd: string, fallbackName: string): { name: string; email: string } {
  const nameProbe = spawnSync("git", ["config", "--get", "user.name"], { cwd, encoding: "utf8" });
  const emailProbe = spawnSync("git", ["config", "--get", "user.email"], { cwd, encoding: "utf8" });
  const name = (nameProbe.status === 0 ? nameProbe.stdout.trim() : "") || fallbackName;
  const email = (emailProbe.status === 0 ? emailProbe.stdout.trim() : "") || "starter@local";
  return { name, email };
}

export async function scaffold(options: Options): Promise<ScaffoldResult> {
  const source = templateRoot();
  if (!(await fileExists(join(source, "AGENTS.md")))) {
    throw new Error(
      `Template not found at ${source}. The published package must include templates/.`,
    );
  }

  const existedBefore = await fileExists(options.targetDir);
  if (existedBefore) {
    const existing = await readdir(options.targetDir);
    if (existing.length > 0) {
      throw new CliError(`Target directory is not empty: ${options.targetDir}`);
    }
  }

  if (!options.dryRun) {
    if (options.install) {
      assertToolAvailable(
        "pnpm",
        "Install pnpm (e.g. corepack enable) or re-run with --skip-install.",
      );
    }
    if (options.git) {
      assertToolAvailable("git", "Install git or re-run with --no-git.");
    }
  }

  const tokens: Record<string, string> = {
    PROJECT_NAME: options.projectName,
    PROJECT_NAME_TITLE: options.projectName
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
    GITHUB_USER: options.owner,
    OWNER: options.owner,
    LICENSE_LABEL: options.license === "mit" ? "MIT" : "Proprietary",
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
    WEB_E2E: options.target !== "mobile" && has("e2e"),
    SECURITY: has("security"),
    DEPLOY: has("deploy"),
    CLOUD: has("r2") || has("kv") || has("queues") || has("durable"),
    KV_QUEUE: has("kv") || has("queues"),
    KV_DURABLE: has("kv") || has("durable"),
    CLOUD_ROUTE: has("kv") || has("queues") || has("durable"),
    NOT_WEB: options.target === "mobile",
    NOT_MOBILE: options.target === "web",
    NOT_AUTH: !has("auth"),
    NOT_TELEGRAM: !has("telegram"),
  };

  const skipPaths = new Set<string>();
  if (!flags.WEB) {
    skipPaths.add("apps/web");
    skipPaths.add("packages/ui");
    skipPaths.add(".agents/skills/add-ui-feature");
  }
  if (!flags.MOBILE) skipPaths.add("apps/mobile");
  if (!flags.AUTH) {
    skipPaths.add("packages/auth");
    skipPaths.add(".agents/skills/add-auth-flow");
    skipPaths.add("apps/api/src/middleware/auth.ts");
    skipPaths.add("apps/api/src/routes/me.ts");
    skipPaths.add("apps/api/src/routes/items.ts");
    skipPaths.add("apps/web/src/features/auth");
    skipPaths.add("apps/web/src/features/items");
    skipPaths.add("apps/web/src/lib/auth-client.ts");
  }
  if (!flags.TELEGRAM) {
    skipPaths.add("packages/db/migrations/0001_giant_reavers.sql");
    skipPaths.add("packages/db/migrations/meta/0001_snapshot.json");
  }
  if (!flags.R2) {
    skipPaths.add("apps/api/src/routes/uploads.ts");
    skipPaths.add("packages/cloud/src/r2.ts");
    skipPaths.add(".agents/skills/add-file-upload");
  }
  if (!flags.KV) skipPaths.add("packages/cloud/src/kv.ts");
  if (!flags.QUEUES) skipPaths.add("packages/cloud/src/queue.ts");
  if (!flags.DURABLE) skipPaths.add("packages/cloud/src/durable.ts");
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

  const generated = buildGeneratedFiles(options, flags);
  const generatedSet = new Set(generated.map((item) => item.path));

  if (options.dryRun) {
    const copied = await copyTemplate(source, options.targetDir, tokens, {
      dryRun: true,
      flags,
      shouldSkip: (path) => {
        if (generatedSet.has(path)) return true;
        for (const skip of skipPaths) {
          if (path === skip || path.startsWith(`${skip}/`)) return true;
        }
        return false;
      },
    });
    return {
      files: [...copied, ...generated.map((item) => item.path)],
      targetDir: options.targetDir,
      cloudResults: [],
    };
  }

  await mkdir(options.targetDir, { recursive: true });
  try {
    const copied = await copyTemplate(source, options.targetDir, tokens, {
      dryRun: false,
      flags,
      shouldSkip: (path) => {
        if (generatedSet.has(path)) return true;
        for (const skip of skipPaths) {
          if (path === skip || path.startsWith(`${skip}/`)) return true;
        }
        return false;
      },
    });

    for (const item of generated) {
      const fullPath = join(options.targetDir, item.path);
      await mkdir(dirname(fullPath), { recursive: true });
      await writeFile(fullPath, item.content, "utf8");
    }

    const files = [...copied, ...generated.map((item) => item.path)];
    const unresolved = await findUnresolvedTokens(options.targetDir, files);
    if (unresolved.length > 0) {
      throw new Error(`Unresolved template tokens:\n${unresolved.join("\n")}`);
    }

    const devVarsLines = [
      ...(flags.AUTH
        ? [
            `BETTER_AUTH_SECRET="${randomBytes(32).toString("base64url")}"`,
            `BETTER_AUTH_URL="http://localhost:8787"`,
          ]
        : []),
      `APP_URL="http://localhost:5173"`,
      `ENVIRONMENT="local"`,
    ];
    await mkdir(join(options.targetDir, "apps", "api"), { recursive: true });
    await writeFile(
      join(options.targetDir, "apps", "api", ".dev.vars"),
      `${devVarsLines.join("\n")}\n`,
      { encoding: "utf8", mode: 0o600 },
    );

    if (flags.WEB) {
      await writeFile(
        join(options.targetDir, ".env"),
        `VITE_API_URL="http://localhost:8787"\n`,
        "utf8",
      );
    }
    if (flags.MOBILE) {
      await mkdir(join(options.targetDir, "apps", "mobile"), { recursive: true });
      await writeFile(
        join(options.targetDir, "apps", "mobile", ".env"),
        `EXPO_PUBLIC_API_URL="http://localhost:8787"\n`,
        "utf8",
      );
    }

    if (options.git) {
      run("git", ["init", "-q"], options.targetDir);
    }
    if (options.install) {
      run("pnpm", ["install"], options.targetDir);
      run("pnpm", ["exec", "oxfmt", "--write", "."], options.targetDir);
    }

    let cloudResults: Awaited<ReturnType<typeof setupCloudResources>> = [];
    if (options.cloudCreate) {
      cloudResults = await setupCloudResources(options);
    }

    if (options.skills) {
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
      const identity = readGitIdentity(options.targetDir, options.owner);
      run("git", ["add", "-A"], options.targetDir);
      run(
        "git",
        [
          "-c",
          `user.name=${identity.name}`,
          "-c",
          `user.email=${identity.email}`,
          "commit",
          "-q",
          "-m",
          "chore: initial scaffold",
        ],
        options.targetDir,
      );
    }

    return { files, targetDir: options.targetDir, cloudResults };
  } catch (error) {
    if (!existedBefore) {
      await rm(options.targetDir, { recursive: true, force: true }).catch(() => {});
    }
    throw error;
  }
}
