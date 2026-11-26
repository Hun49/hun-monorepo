import { resolve } from "node:path";

export type Target = "both" | "web" | "mobile";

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
}

export interface ParsedArgs {
  projectName?: string;
  install?: boolean;
  git?: boolean;
  dryRun?: boolean;
  yes?: boolean;
  skills?: boolean;
  target?: Target;
  features?: Feature[];
  help?: boolean;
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
    throw new CliError(`Invalid project name "${input}". Use lowercase letters, numbers and dashes (max 48 chars).`);
  }
  return name;
}

function parseFeatures(input: string): Feature[] {
  const parts = input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const invalid = parts.filter((part) => !FEATURE_NAMES.includes(part as Feature));
  if (invalid.length > 0) {
    throw new CliError(`Unknown feature(s): ${invalid.join(", ")}. Pick from ${FEATURE_NAMES.join(", ")}.`);
  }
  return [...new Set(parts)] as Feature[];
}

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const result: ParsedArgs = {};
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg.startsWith("--features=")) {
      result.features = parseFeatures(arg.slice("--features=".length));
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
        case "--web":
          result.target = "web";
          break;
        case "--mobile":
          result.target = "mobile";
          break;
        case "--both":
          result.target = "both";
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
  if (first !== undefined) result.projectName = normalizeProjectName(first);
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
    targetDir: answers.targetDir ?? resolve(process.cwd(), projectName),
    install: parsed.install ?? answers.install ?? true,
    git: parsed.git ?? answers.git ?? true,
    dryRun: parsed.dryRun ?? false,
    yes: parsed.yes ?? false,
    skills: parsed.skills ?? true,
    target,
    features,
  };
}

export const HELP = `
  create-hun-monorepo  Scaffold an AI-native Cloudflare monorepo

  Usage:
    npx create-hun-monorepo <project-name> [options]

  Platforms (interactive prompt if omitted):
    --both             web + mobile + API (default with --yes)
    --web              web + API only
    --mobile           mobile + API only

  Features (default: all):
    --features=a,b     comma list from: ${FEATURE_NAMES.join(", ")}
                       e.g. --features=auth,r2,durable,e2e
                       mobile forces "auth"; telegram requires "auth"

  Other:
    -y, --yes          accept all defaults, no prompts
    --skip-install     do not run pnpm install
    --no-git           do not init git or commit
    --skip-skills      do not install external skills
    --dry-run          list files that would be created
    -h, --help         show this help

  Example:
    npx create-hun-monorepo my-app --web --features=auth,r2,e2e
`.trim();
