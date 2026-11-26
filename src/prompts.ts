import { cancel, confirm, intro, isCancel, outro, text } from "@clack/prompts";
import { CliError, normalizeProjectName, type Options, type ParsedArgs, toOptions } from "./options.js";

function guard<T>(value: T | symbol, message = "Cancelled."): T {
  if (isCancel(value)) {
    cancel(message);
    process.exit(0);
  }
  return value as T;
}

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
  if (!parsed.yes) {
    answers.install = guard<boolean>(
      await confirm({ message: "Install dependencies with pnpm?", initialValue: true }),
    );
    answers.git = guard<boolean>(
      await confirm({ message: "Initialize a git repository?", initialValue: true }),
    );
  }

  outro(`Scaffolding ${projectName}…`);
  return toOptions(parsed, answers);
}

export function assertOptions(options: Options): void {
  if (!options.dryRun && !/^[a-z][a-z0-9-]*$/.test(options.projectName)) {
    throw new CliError("Invalid project name.");
  }
}
