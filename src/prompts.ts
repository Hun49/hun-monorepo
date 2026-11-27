import { cancel, confirm, intro, isCancel, multiselect, outro, select, text } from "@clack/prompts";
import { CLOUD_RESOURCES, isWranglerLoggedIn } from "./cloud.js";
import {
  FEATURE_NAMES,
  normalizeProjectName,
  type Feature,
  type Options,
  type ParsedArgs,
  type Target,
  toOptions,
} from "./options.js";

function guard<T>(value: T | symbol, message = "Cancelled."): T {
  if (isCancel(value)) {
    cancel(message);
    process.exit(0);
  }
  return value as T;
}

const FEATURE_LABELS: Record<Feature, string> = {
  auth: "Better Auth (email/password + Expo)",
  r2: "R2 file uploads",
  kv: "KV cache",
  queues: "Queues background jobs",
  durable: "Durable Objects (SQLite)",
  telegram: "Telegram login (needs auth)",
  e2e: "Playwright browser tests",
  security: "gitleaks + semgrep + audit",
  deploy: "GitHub Actions deploy workflows",
};

export async function gatherOptions(parsed: ParsedArgs): Promise<Options> {
  intro("Hun monorepo — AI-native starter");

  let projectName = parsed.projectName;
  if (projectName === undefined) {
    const answer = await text({
      message: "Project name",
      placeholder: "my-app",
      validate(value) {
        if (!value || !value.trim()) return "A name is required.";
        try {
          normalizeProjectName(value);
          return undefined;
        } catch (error) {
          return error instanceof Error ? error.message : "Invalid name.";
        }
      },
    });
    projectName = normalizeProjectName(guard<string>(answer));
  }

  const answers: Partial<Options> = { projectName };

  if (parsed.target === undefined) {
    answers.target = guard<Target>(
      await select({
        message: "What should this project include?",
        options: [
          { value: "both", label: "Both web + mobile (recommended)" },
          { value: "web", label: "Web only" },
          { value: "mobile", label: "Mobile only" },
        ],
        initialValue: "both",
      }),
    );
  }

  if (parsed.features === undefined) {
    const chosen = guard<Feature[]>(
      await multiselect({
        message: "Which features do you want? (space to toggle, enter to confirm)",
        options: FEATURE_NAMES.map((name) => ({ value: name, label: FEATURE_LABELS[name] })),
        initialValues: [...FEATURE_NAMES],
        required: false,
      }),
    );
    answers.features = chosen as Feature[];
  }

  if (parsed.cloudCreate === undefined && isWranglerLoggedIn()) {
    const create = guard<boolean>(
      await confirm({
        message: "Wrangler is logged in. Create Cloudflare resources on this account?",
        initialValue: false,
      }),
    );
    answers.cloudCreate = create;
    if (create && parsed.cloudResources === undefined) {
      answers.cloudResources = guard<string[]>(
        await multiselect({
          message: "Which resources should be created?",
          options: CLOUD_RESOURCES.map((name) => ({ value: name, label: name.toUpperCase() })),
          initialValues: [...CLOUD_RESOURCES],
          required: true,
        }),
      );
    }
  }

  if (!parsed.yes) {
    answers.install = guard<boolean>(
      await confirm({ message: "Install dependencies with pnpm?", initialValue: true }),
    );
    answers.git = guard<boolean>(
      await confirm({ message: "Initialize a git repository?", initialValue: true }),
    );
  }

  const options = toOptions(parsed, answers);
  outro(`Scaffolding ${options.projectName} (${options.target})…`);
  return options;
}
