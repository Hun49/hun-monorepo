import { resolve } from "node:path";

export interface Options {
  projectName: string;
  targetDir: string;
  install: boolean;
  git: boolean;
  dryRun: boolean;
  yes: boolean;
  skills: boolean;
}

export interface ParsedArgs {
  projectName?: string;
  install?: boolean;
  git?: boolean;
  dryRun?: boolean;
  yes?: boolean;
  skills?: boolean;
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

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const result: ParsedArgs = {};
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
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
      case "-h":
      case "--help":
        result.help = true;
        break;
      default:
        if (arg.startsWith("-")) {
          throw new CliError(`Unknown option: ${arg}`);
        }
        positional.push(arg);
    }
  }

  if (positional.length > 1) {
    throw new CliError("Only one project name may be given as a positional argument.");
  }
  const first = positional[0];
  if (first !== undefined) {
    result.projectName = normalizeProjectName(first);
  }
  return result;
}

export function toOptions(parsed: ParsedArgs, answers: Partial<Options> = {}): Options {
  const projectName = parsed.projectName ?? answers.projectName;
  if (projectName === undefined) {
    throw new CliError("A project name is required.");
  }
  return {
    projectName,
    targetDir: answers.targetDir ?? resolve(process.cwd(), projectName),
    install: parsed.install ?? answers.install ?? true,
    git: parsed.git ?? answers.git ?? true,
    dryRun: parsed.dryRun ?? false,
    yes: parsed.yes ?? false,
    skills: parsed.skills ?? true,
  };
}

export const HELP = `
  create-hun-monorepo  Scaffold an AI-native Cloudflare monorepo

  Usage:
    npx create-hun-monorepo <project-name> [options]

  Options:
    -y, --yes          Accept all defaults, no prompts
    --skip-install     Do not run pnpm install
    --no-git           Do not run git init / initial commit
    --dry-run          List the files that would be created
    --skip-skills      Do not install external anti-slop/best-practice skills
    -h, --help         Show this help

  Example:
    npx create-hun-monorepo my-app
`.trim();
