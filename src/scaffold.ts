import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Options } from "./options.js";
import { copyTemplate, fileExists } from "./render.js";
import { findUnresolvedTokens } from "./verify.js";

export interface ScaffoldResult {
  files: string[];
  targetDir: string;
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

  const files = await copyTemplate(source, options.targetDir, tokens, { dryRun: options.dryRun });

  if (options.dryRun) {
    return { files, targetDir: options.targetDir };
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

  return { files, targetDir: options.targetDir };
}
