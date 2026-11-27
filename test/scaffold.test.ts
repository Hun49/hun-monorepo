import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { normalizeProjectName, parseArgs, toOptions } from "../src/options.js";
import { scaffold } from "../src/scaffold.js";
import { findUnresolvedTokens } from "../src/verify.js";

describe("options", () => {
  it("normalizes names", () => {
    expect(normalizeProjectName("My Cool App!")).toBe("my-cool-app");
    expect(() => normalizeProjectName("!!!")).toThrow(/Invalid project name/);
  });

  it("parses flags", () => {
    expect(parseArgs(["demo", "--yes", "--skip-install", "--no-git", "--skip-skills"])).toEqual({
      projectName: "demo",
      yes: true,
      install: false,
      git: false,
      skills: false,
    });
  });
});

describe("scaffold", () => {
  it("writes a complete, token-free project", async () => {
    const root = await mkdtemp(join(tmpdir(), "hun-scaffold-"));
    const targetDir = join(root, "test-app");
    try {
      const result = await scaffold({
        projectName: "test-app",
        targetDir,
        install: false,
        git: false,
        dryRun: false,
        yes: true,
        skills: false,
        target: "both",
        features: ["auth", "r2", "kv", "queues", "durable", "telegram", "e2e", "security", "deploy"],
        cloudCreate: false,
        cloudResources: ["d1", "r2", "kv", "queue"],
      });

      expect(result.files).toContain("AGENTS.md");
      expect(result.files).toContain("agent/AGENTS.md");
      expect(result.files).toContain("apps/api/src/index.ts");
      expect(result.files).toContain("apps/mobile/app/index.tsx");
      expect(result.files).toContain("packages/auth/src/index.ts");
      expect(result.files).toContain("packages/cloud/src/durable.ts");
      expect(result.files).toContain(".opencode/skills/add-api-endpoint/SKILL.md");
      expect(await findUnresolvedTokens(targetDir, result.files)).toEqual([]);

      const pkg = JSON.parse(await readFile(join(targetDir, "package.json"), "utf8"));
      expect(pkg.name).toBe("test-app");
      expect(await readFile(join(targetDir, ".env"), "utf8")).toContain("VITE_API_URL");
      expect(await readFile(join(targetDir, "apps", "mobile", ".env"), "utf8")).toContain("EXPO_PUBLIC_API_URL");
      const vars = await readFile(join(targetDir, "apps", "api", ".dev.vars"), "utf8");
      expect(vars).toMatch(/^BETTER_AUTH_SECRET="[\w-]{40,}"$/m);
      expect(await readFile(join(targetDir, "packages/db/migrations/meta/_journal.json"), "utf8")).toContain("0000");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("applies platform and feature selection", async () => {
    const root = await mkdtemp(join(tmpdir(), "hun-scaffold-"));
    try {
      const webOnly = await scaffold({
        projectName: "web-only",
        targetDir: join(root, "web-only"),
        install: false,
        git: false,
        dryRun: false,
        yes: true,
        skills: false,
        target: "web",
        features: ["auth", "r2", "e2e", "security", "deploy"],
        cloudCreate: false,
        cloudResources: ["d1", "r2", "kv", "queue"],
      });
      expect(webOnly.files.some((file) => file.startsWith("apps/mobile/"))).toBe(false);
      expect(webOnly.files).toContain("packages/cloud/src/r2.ts");
      expect(webOnly.files).not.toContain("apps/api/src/routes/cloud.ts");
      expect(webOnly.files).toContain("packages/auth/src/index.ts");

      const mobileOnly = await scaffold({
        projectName: "mobile-only",
        targetDir: join(root, "mobile-only"),
        install: false,
        git: false,
        dryRun: false,
        yes: true,
        skills: false,
        target: "mobile",
        features: ["auth", "durable", "security"],
        cloudCreate: false,
        cloudResources: ["d1", "r2", "kv", "queue"],
      });
      expect(mobileOnly.files.some((file) => file.startsWith("apps/web/"))).toBe(false);
      expect(mobileOnly.files).toContain("apps/mobile/app/index.tsx");
      expect(mobileOnly.files).not.toContain("apps/api/src/routes/uploads.ts");
      expect(mobileOnly.files).toContain("apps/api/src/routes/cloud.ts");

      const parsed = toOptions({
        projectName: "forced",
        target: "mobile",
        features: ["durable"],
      });
      expect(parsed.features).toContain("auth");
      expect(parsed.features).not.toContain("telegram");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
