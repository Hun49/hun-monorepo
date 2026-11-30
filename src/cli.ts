#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import colors from "picocolors";
import { CliError, HELP, parseArgs, toOptions } from "./options.js";
import { gatherOptions } from "./prompts.js";
import { scaffold } from "./scaffold.js";

const { bold, cyan, green, red } = colors;

function packageVersion(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const raw = readFileSync(resolve(here, "..", "package.json"), "utf8");
  const pkg = JSON.parse(raw) as { version?: string };
  return pkg.version ?? "0.0.0";
}

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.version) {
    console.log(`create-hun-monorepo v${packageVersion()}`);
    return;
  }
  if (parsed.help) {
    console.log(HELP);
    return;
  }
  if (parsed.yes && parsed.projectName === undefined) {
    throw new CliError("--yes requires a project name, e.g. --yes my-app");
  }

  const options = parsed.yes ? toOptions(parsed) : await gatherOptions(parsed);
  const { files, targetDir, cloudResults } = await scaffold(options);

  if (options.dryRun) {
    console.log(cyan(`Would create ${files.length} files in ${targetDir}:`));
    for (const file of files) console.log(`  ${file}`);
    return;
  }

  console.log(green(`\nCreated ${files.length} files in ${targetDir}`));
  if (cloudResults.length > 0) {
    console.log(bold("\nCloudflare resources:"));
    for (const result of cloudResults) {
      console.log(`  ${result.ok ? green("✓") : red("✗")} ${result.label}: ${result.detail}`);
    }
  }
  console.log(bold("\nNext steps:"));
  if (options.targetDir !== process.cwd()) {
    console.log(`  cd ${options.projectName}`);
  }
  if (!options.install) {
    console.log("  pnpm install");
  }
  console.log("  pnpm db:migrate:local   # apply D1 migrations locally");
  console.log("  pnpm dev                # web :5173 + api :8787");
  console.log("  pnpm verify             # typecheck + lint + test + build");
  console.log(
    cyan("\nDeploy: npx wrangler login, then push to main (see .github/workflows/deploy.yml)."),
  );
}

main().catch((error: unknown) => {
  console.error(red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
