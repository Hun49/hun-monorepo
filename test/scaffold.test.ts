import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { bindWranglerIds } from "../src/cloud.js";
import { normalizeProjectName, parseArgs, toOptions } from "../src/options.js";
import { copyTemplate, renderText } from "../src/render.js";
import { scaffold } from "../src/scaffold.js";
import { findUnresolvedTokens } from "../src/verify.js";

describe("options", () => {
  it("normalizes names", () => {
    expect(normalizeProjectName("My Cool App!")).toBe("my-cool-app");
    expect(() => normalizeProjectName("!!!")).toThrow(/Invalid project name/);
  });

  it("parses space-separated and equals flags, client mode, and version", () => {
    expect(parseArgs(["demo", "--yes", "--skip-install", "--no-git", "--skip-skills"])).toEqual({
      projectName: "demo",
      yes: true,
      install: false,
      git: false,
      skills: false,
    });

    expect(
      parseArgs([
        "client-app",
        "--client",
        "--owner",
        "Acme Corp",
        "--features",
        "auth,r2",
        "--cloud-resources",
        "d1,queues",
        "--with-skills",
      ]),
    ).toEqual({
      projectName: "client-app",
      license: "proprietary",
      owner: "Acme Corp",
      features: ["auth", "r2"],
      cloudResources: ["d1", "queue"],
      cloudCreate: true,
      skills: true,
    });

    expect(parseArgs(["-v"])).toEqual({ version: true });
    expect(() => parseArgs(["app", "--web", "--mobile"])).toThrow(/at most one platform/);
    expect(() => parseArgs(["app", "--features="])).toThrow(/requires at least one/);
  });

  it("supports current directory shorthand", () => {
    const parsed = parseArgs(["."]);
    expect(parsed.targetDir).toBe(process.cwd());
    expect(parsed.projectName).toBeTruthy();
  });
});

describe("cloud binding", () => {
  it("binds named D1 and KV placeholders without swapping prod and staging", () => {
    const template = [
      'database_id = "REPLACE_WITH_D1_PROD_ID"',
      'id = "REPLACE_WITH_KV_PROD_ID"',
      'database_id = "REPLACE_WITH_D1_STAGING_ID"',
      'id = "REPLACE_WITH_KV_STAGING_ID"',
    ].join("\n");

    const bound = bindWranglerIds(template, {
      d1Prod: "11111111-1111-1111-1111-111111111111",
      d1Staging: "22222222-2222-2222-2222-222222222222",
      kvProd: "33333333-3333-3333-3333-333333333333",
      kvStaging: "44444444-4444-4444-4444-444444444444",
    });

    expect(bound).toBe(
      [
        'database_id = "11111111-1111-1111-1111-111111111111"',
        'id = "33333333-3333-3333-3333-333333333333"',
        'database_id = "22222222-2222-2222-2222-222222222222"',
        'id = "44444444-4444-4444-4444-444444444444"',
      ].join("\n"),
    );
  });
});

describe("render", () => {
  it("copies binary files verbatim without UTF-8 corruption and maps _gitignore", async () => {
    const root = await mkdtemp(join(tmpdir(), "hun-render-"));
    try {
      const src = join(root, "src");
      const dst = join(root, "dst");
      await mkdir(src, { recursive: true });
      const rawPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0x00]);
      await writeFile(join(src, "logo.png"), rawPng);
      await writeFile(join(src, "_gitignore"), "node_modules/\n");

      const written = await copyTemplate(src, dst, {}, { dryRun: false });
      expect(written).toContain("logo.png");
      expect(written).toContain(".gitignore");
      expect(await readFile(join(dst, "logo.png"))).toEqual(rawPng);
      expect(await readFile(join(dst, ".gitignore"), "utf8")).toBe("node_modules/\n");
      expect(() => renderText("__IF_UNKNOWN_FLAG__\nhi\n__ENDIF_UNKNOWN_FLAG__\n", {}, {})).toThrow(
        /Unknown template condition flag/,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe("scaffold", () => {
  it("writes a complete, token-free project with catalog and named placeholders", async () => {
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
        features: [
          "auth",
          "r2",
          "kv",
          "queues",
          "durable",
          "telegram",
          "e2e",
          "security",
          "deploy",
        ],
        license: "mit",
        owner: "Test Owner",
        cloudCreate: false,
        cloudResources: ["d1", "r2", "kv", "queue"],
      });

      expect(result.files).toContain("AGENTS.md");
      expect(result.files).toContain("CLAUDE.md");
      expect(result.files).toContain("agent/AGENTS.md");
      expect(result.files).toContain("docs/HANDOFF.md");
      expect(result.files).toContain(".gitignore");
      expect(result.files).toContain("pnpm-workspace.yaml");
      expect(result.files).toContain("apps/api/src/index.ts");
      expect(result.files).toContain("apps/mobile/app/index.tsx");
      expect(result.files).toContain("apps/web/public/_headers");
      expect(result.files).toContain("apps/web/public/theme-init.js");
      expect(result.files).toContain("packages/auth/src/index.ts");
      expect(result.files).toContain("packages/cloud/src/durable.ts");
      expect(result.files).toContain("packages/theme/tokens.json");
      expect(result.files).toContain("packages/ui/components.json");
      expect(result.files).toContain("packages/shared/test/schemas.test.ts");
      expect(result.files).toContain("packages/db/test/schema.test.ts");
      expect(result.files).toContain(".agents/skills/anti-hack/SKILL.md");
      expect(result.files).toContain(".agents/skills/anti-design-slop/SKILL.md");
      expect(result.files).toContain(".agents/skills/tdd-workflow/SKILL.md");
      expect(result.files).toContain(".agents/skills/performance-and-craft/SKILL.md");
      expect(result.files).toContain(".agents/skills/docs-first-and-current-apis/SKILL.md");
      expect(result.files).toContain(".agents/skills/add-api-endpoint/SKILL.md");
      expect(result.files.some((f) => f.startsWith(".opencode/skills/"))).toBe(false);
      expect(await findUnresolvedTokens(targetDir, result.files)).toEqual([]);

      const pkg = JSON.parse(await readFile(join(targetDir, "package.json"), "utf8"));
      expect(pkg.name).toBe("test-app");
      expect(pkg.license).toBe("MIT");
      expect(pkg.author).toBe("Test Owner");
      expect(pkg.scripts.skills).toBeUndefined();

      const workspaceYaml = await readFile(join(targetDir, "pnpm-workspace.yaml"), "utf8");
      expect(workspaceYaml).toContain("catalog:");

      expect(await readFile(join(targetDir, ".env"), "utf8")).toContain("VITE_API_URL");
      expect(await readFile(join(targetDir, "apps", "mobile", ".env"), "utf8")).toContain(
        "EXPO_PUBLIC_API_URL",
      );
      const vars = await readFile(join(targetDir, "apps", "api", ".dev.vars"), "utf8");
      expect(vars).toMatch(/^BETTER_AUTH_SECRET="[\w-]{40,}"$/m);
      expect(vars).toContain('ENVIRONMENT="local"');
      await expect(stat(join(targetDir, ".dev.vars"))).rejects.toThrow();

      const wranglerToml = await readFile(join(targetDir, "apps", "api", "wrangler.toml"), "utf8");
      expect(wranglerToml).toContain('database_id = "REPLACE_WITH_D1_PROD_ID"');
      expect(wranglerToml).toContain('database_id = "REPLACE_WITH_D1_STAGING_ID"');
      expect(wranglerToml).toContain('id = "REPLACE_WITH_KV_PROD_ID"');
      expect(wranglerToml).toContain('id = "REPLACE_WITH_KV_STAGING_ID"');
      expect(wranglerToml).toContain('ENVIRONMENT = "production"');
      expect(
        await readFile(join(targetDir, "packages/db/migrations/meta/_journal.json"), "utf8"),
      ).toContain("0000");
      expect(result.files).toContain("packages/db/migrations/0001_giant_reavers.sql");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("supports proprietary client mode without hardcoded Hun49 branding", async () => {
    const root = await mkdtemp(join(tmpdir(), "hun-client-"));
    const targetDir = join(root, "client-portal");
    try {
      await scaffold({
        projectName: "client-portal",
        targetDir,
        install: false,
        git: false,
        dryRun: false,
        yes: true,
        skills: false,
        target: "web",
        features: ["auth", "r2", "security"],
        license: "proprietary",
        owner: "Acme Corp",
        cloudCreate: false,
        cloudResources: ["d1"],
      });

      const pkg = JSON.parse(await readFile(join(targetDir, "package.json"), "utf8"));
      expect(pkg.license).toBe("UNLICENSED");
      expect(pkg.author).toBe("Acme Corp");
      expect(pkg.devDependencies["@playwright/test"]).toBeUndefined();
      expect(pkg.devDependencies.secretlint).toBe("^14.1.0");

      const license = await readFile(join(targetDir, "LICENSE"), "utf8");
      expect(license).toContain("Acme Corp");
      expect(license).not.toContain("MIT License");

      const readme = await readFile(join(targetDir, "README.md"), "utf8");
      expect(readme).toContain("Proprietary");
      expect(readme).toContain("Acme Corp");
      expect(readme).not.toContain("Hun49");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("applies platform and feature permutations with valid JSON everywhere", async () => {
    const root = await mkdtemp(join(tmpdir(), "hun-matrix-"));
    try {
      const combos: {
        name: string;
        target: "both" | "web" | "mobile";
        features: (
          | "auth"
          | "r2"
          | "kv"
          | "queues"
          | "durable"
          | "telegram"
          | "e2e"
          | "security"
          | "deploy"
        )[];
      }[] = [
        { name: "web-r2", target: "web", features: ["auth", "r2", "e2e", "security", "deploy"] },
        { name: "mobile-durable", target: "mobile", features: ["auth", "durable", "security"] },
        { name: "web-kv-only", target: "web", features: ["kv"] },
        { name: "web-queues-only", target: "web", features: ["queues"] },
        { name: "web-no-auth-e2e", target: "web", features: ["e2e"] },
      ];

      for (const combo of combos) {
        const dir = join(root, combo.name);
        const result = await scaffold({
          projectName: combo.name,
          targetDir: dir,
          install: false,
          git: false,
          dryRun: false,
          yes: true,
          skills: false,
          target: combo.target,
          features: combo.features,
          license: "mit",
          owner: "Tester",
          cloudCreate: false,
          cloudResources: ["d1"],
        });

        expect(await findUnresolvedTokens(dir, result.files)).toEqual([]);
        if (combo.target === "mobile") {
          expect(result.files.some((f) => f.startsWith("packages/ui/"))).toBe(false);
          expect(result.files.some((f) => f.startsWith("apps/web/"))).toBe(false);
          expect(result.files).not.toContain(".agents/skills/add-ui-feature/SKILL.md");
        }
        if (!combo.features.includes("r2")) {
          expect(result.files).not.toContain(".agents/skills/add-file-upload/SKILL.md");
        }
        if (!combo.features.includes("auth")) {
          expect(result.files).not.toContain(".agents/skills/add-auth-flow/SKILL.md");
        }
        if (combo.target === "web" && combo.features.includes("auth")) {
          const authSrc = await readFile(join(dir, "packages/auth/src/index.ts"), "utf8");
          expect(authSrc).toContain("const basePlugins: BetterAuthPlugin[] = [];");
        }
        if (combo.target === "mobile" && combo.features.includes("auth")) {
          const authSrc = await readFile(join(dir, "packages/auth/src/index.ts"), "utf8");
          expect(authSrc).toContain("const basePlugins: BetterAuthPlugin[] = [expo()];");
        }
        for (const file of result.files.filter((f) => f.endsWith(".json"))) {
          const content = await readFile(join(dir, file), "utf8");
          expect(() => JSON.parse(content)).not.toThrow();
        }
      }

      const parsed = toOptions({
        projectName: "forced",
        target: "mobile",
        features: ["durable"],
      });
      expect(parsed.features).toContain("auth");
      expect(parsed.features).not.toContain("telegram");
      expect(parsed.skills).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
