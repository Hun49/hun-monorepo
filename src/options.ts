import { spawnSync } from "node:child_process";
import { basename, resolve } from "node:path";

export type Target = "both" | "web" | "mobile";
export type LicenseMode = "mit" | "proprietary";

export const FEATURE_NAMES = [
  "auth",
  "r2",
  "kv",
  "queues",
  "durable",
  "telegram",
  "e2e",
  "security",
  "deploy",
] as const;

export type Feature = (typeof FEATURE_NAMES)[number];

export interface Options {
  projectName: string;
  targetDir: string;
  install: boolean;
  git: boolean;
  dryRun: boolean;
  yes: boolean;
  skills: boolean;
  target: Target;
  features: Feature[];
  license: LicenseMode;
  owner: string;
  cloudCreate: boolean;
  cloudResources: string[];
}

export interface ParsedArgs {
  projectName?: string;
  targetDir?: string;
  install?: boolean;
  git?: boolean;
  dryRun?: boolean;
  yes?: boolean;
  skills?: boolean;
  target?: Target;
  features?: Feature[];
  license?: LicenseMode;
  owner?: string;
  cloudCreate?: boolean;
  cloudResources?: string[];
  help?: boolean;
  version?: boolean;
}

export class CliError extends Error {
  override name = "CliError";
}

const NAME_RE = /^[a-z][a-z0-9-]*$/;

export function normalizeProjectName(input: string): string {
  const name = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!NAME_RE.test(name) || name.length > 48) {
    throw new CliError(
      `Invalid project name "${input}". Use lowercase letters, numbers and dashes (max 48 chars).`,
    );
  }
  return name;
}

export function defaultOwner(): string {
  const probe = spawnSync("git", ["config", "--get", "user.name"], {
    encoding: "utf8",
    timeout: 2_000,
  });
  const gitName = probe.status === 0 ? probe.stdout.trim() : "";
  return gitName || "Developer";
}

function parseFeatures(input: string): Feature[] {
  const parts = input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new CliError(`--features requires at least one item from: ${FEATURE_NAMES.join(", ")}.`);
  }
  const invalid = parts.filter((part) => !FEATURE_NAMES.includes(part as Feature));
  if (invalid.length > 0) {
    throw new CliError(
      `Unknown feature(s): ${invalid.join(", ")}. Pick from ${FEATURE_NAMES.join(", ")}.`,
    );
  }
  return [...new Set(parts)] as Feature[];
}

function parseCloudResources(input: string): string[] {
  const raw = input
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean)
    .map((name) => (name === "queues" ? "queue" : name));
  if (raw.length === 0) {
    throw new CliError(`--cloud-resources requires at least one of: d1, r2, kv, queue, all.`);
  }
  if (raw.includes("all")) {
    return ["d1", "r2", "kv", "queue"];
  }
  const invalid = raw.filter((name) => !["d1", "r2", "kv", "queue"].includes(name));
  if (invalid.length > 0) {
    throw new CliError(`Unknown cloud resource: ${invalid.join(", ")}`);
  }
  return [...new Set(raw)];
}

function parseLicense(input: string): LicenseMode {
  const value = input.trim().toLowerCase();
  if (value === "mit" || value === "proprietary") return value;
  throw new CliError(`Invalid license "${input}". Use "mit" or "proprietary".`);
}

function readFlagValue(
  argv: readonly string[],
  index: number,
  flag: string,
): { value: string; nextIndex: number } {
  const arg = argv[index] ?? "";
  const eqPrefix = `${flag}=`;
  if (arg.startsWith(eqPrefix)) {
    return { value: arg.slice(eqPrefix.length), nextIndex: index };
  }
  const next = argv[index + 1];
  if (next === undefined || next.startsWith("-")) {
    throw new CliError(`Option ${flag} requires a value.`);
  }
  return { value: next, nextIndex: index + 1 };
}

function setTarget(result: ParsedArgs, nextTarget: Target): void {
  if (result.target !== undefined && result.target !== nextTarget) {
    throw new CliError("Choose at most one platform flag: --both, --web, or --mobile.");
  }
  result.target = nextTarget;
}

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const result: ParsedArgs = {};
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg === "--features" || arg.startsWith("--features=")) {
      const { value, nextIndex } = readFlagValue(argv, i, "--features");
      result.features = parseFeatures(value);
      i = nextIndex;
    } else if (arg === "--cloud-resources" || arg.startsWith("--cloud-resources=")) {
      const { value, nextIndex } = readFlagValue(argv, i, "--cloud-resources");
      result.cloudResources = parseCloudResources(value);
      result.cloudCreate = true;
      i = nextIndex;
    } else if (arg === "--license" || arg.startsWith("--license=")) {
      const { value, nextIndex } = readFlagValue(argv, i, "--license");
      result.license = parseLicense(value);
      i = nextIndex;
    } else if (arg === "--owner" || arg.startsWith("--owner=")) {
      const { value, nextIndex } = readFlagValue(argv, i, "--owner");
      const trimmed = value.trim();
      if (!trimmed) throw new CliError("--owner cannot be empty.");
      result.owner = trimmed;
      i = nextIndex;
    } else {
      switch (arg) {
        case "-y":
        case "--yes":
          result.yes = true;
          break;
        case "--skip-install":
          result.install = false;
          break;
        case "--no-git":
          result.git = false;
          break;
        case "--dry-run":
          result.dryRun = true;
          break;
        case "--skip-skills":
          result.skills = false;
          break;
        case "--with-skills":
          result.skills = true;
          break;
        case "--client":
          result.license = "proprietary";
          break;
        case "--create-cloud":
          result.cloudCreate = true;
          break;
        case "--web":
          setTarget(result, "web");
          break;
        case "--mobile":
          setTarget(result, "mobile");
          break;
        case "--both":
          setTarget(result, "both");
          break;
        case "-v":
        case "--version":
          result.version = true;
          break;
        case "-h":
        case "--help":
          result.help = true;
          break;
        default:
          if (arg.startsWith("-")) throw new CliError(`Unknown option: ${arg}`);
          positional.push(arg);
      }
    }
  }

  if (positional.length > 1) throw new CliError("Only one project name may be given.");
  const first = positional[0];
  if (first !== undefined) {
    if (first === ".") {
      result.targetDir = process.cwd();
      result.projectName = normalizeProjectName(basename(process.cwd()));
    } else {
      result.projectName = normalizeProjectName(first);
    }
  }
  return result;
}

export function toOptions(parsed: ParsedArgs, answers: Partial<Options> = {}): Options {
  const projectName = answers.projectName ?? parsed.projectName;
  if (projectName === undefined) throw new CliError("A project name is required.");

  const target = parsed.target ?? answers.target ?? "both";
  let features = [...(parsed.features ?? answers.features ?? FEATURE_NAMES)];

  // Mobile needs Better Auth's Expo client, so auth cannot be disabled there.
  if (target !== "web" && !features.includes("auth")) features.push("auth");
  if (!features.includes("auth")) features = features.filter((feature) => feature !== "telegram");

  return {
    projectName,
    targetDir: answers.targetDir ?? parsed.targetDir ?? resolve(process.cwd(), projectName),
    install: parsed.install ?? answers.install ?? true,
    git: parsed.git ?? answers.git ?? true,
    dryRun: parsed.dryRun ?? false,
    yes: parsed.yes ?? false,
    skills: parsed.skills ?? answers.skills ?? false,
    target,
    features,
    license: parsed.license ?? answers.license ?? "mit",
    owner: parsed.owner ?? answers.owner ?? defaultOwner(),
    cloudCreate: parsed.cloudCreate ?? answers.cloudCreate ?? false,
    cloudResources: parsed.cloudResources ?? answers.cloudResources ?? ["d1", "r2", "kv", "queue"],
  };
}

export const HELP = `
  create-hun-monorepo  Scaffold an AI-native Cloudflare monorepo

  Usage:
    npx create-hun-monorepo <project-name | .> [options]

  Platforms (interactive prompt if omitted):
    --both                  web + mobile + API (default with --yes)
    --web                   web + API only
    --mobile                mobile + API only

  Features (default: all):
    --features <a,b>        comma list from: ${FEATURE_NAMES.join(", ")}
                            e.g. --features auth,r2,durable,e2e
                            mobile forces "auth"; telegram requires "auth"
    --client                shortcut for --license proprietary
    --license <mode>        mit (default) or proprietary
    --owner <name>          author/client name (default: git user.name)
    --create-cloud          create Cloudflare resources if wrangler is logged in
    --cloud-resources <a,b> d1,r2,kv,queue or "all" (default: all)

  Other:
    -y, --yes               accept all defaults, no prompts
    --skip-install          do not run pnpm install
    --no-git                do not init git or commit
    --with-skills           add external remote skills via npx skills add
    --skip-skills           skip external skills (now default)
    --dry-run               list files that would be created
    -v, --version           show package version
    -h, --help              show this help

  Example:
    npx create-hun-monorepo my-app --web --features auth,r2,e2e
`.trim();
