#!/usr/bin/env node
import colors from "picocolors";

const { bold, cyan, green, red } = colors;
import { CliError, HELP, parseArgs, toOptions } from "./options.js";
import { gatherOptions } from "./prompts.js";
import { scaffold } from "./scaffold.js";

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));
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
  console.log(`  cd ${options.projectName}`);
  console.log("  pnpm db:migrate:local   # apply D1 migrations locally");
  console.log("  pnpm dev                # web :5173 + api :8787");
  console.log("  pnpm verify             # typecheck + lint + test + build");
  console.log(cyan("\nDeploy: npx wrangler login, then push to main (see .github/workflows/deploy.yml)."));
}

main().catch((error: unknown) => {
  console.error(red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
