import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Options } from "./options.js";

export const CLOUD_RESOURCES = ["d1", "r2", "kv", "queue"] as const;
export type CloudResource = (typeof CLOUD_RESOURCES)[number];

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const PLACEHOLDER = "00000000-0000-0000-0000-000000000000";

interface CommandResult {
  label: string;
  ok: boolean;
  detail: string;
  id: string | undefined;
}

function run(command: string, args: string[], cwd: string): { ok: boolean; output: string } {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", timeout: 120_000 });
  return {
    ok: result.status === 0,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
}

export function isWranglerLoggedIn(): boolean {
  const result = run("npx", ["-y", "wrangler@4", "whoami"], process.cwd());
  return result.ok && /account|email|user/i.test(result.output);
}

/** Replace the next placeholder only when a real ID was returned, preserving prod/staging order. */
function bindNext(config: string, id: string | undefined): string {
  return config.replace(PLACEHOLDER, id ?? PLACEHOLDER);
}

function summary(result: CommandResult): string {
  return result.ok ? (result.id ? `bound ${result.id}` : "created") : "kept placeholder — create manually";
}

export async function setupCloudResources(options: Options): Promise<CommandResult[]> {
  const wranglerPath = join(options.targetDir, "apps", "api");
  const configPath = join(wranglerPath, "wrangler.toml");
  const has = (name: string): boolean => options.features.includes(name as never);
  const selected = options.cloudResources;
  let config = await readFile(configPath, "utf8");
  const results: CommandResult[] = [];

  const create = (label: string, args: string[]): CommandResult => {
    const result = run("npx", ["-y", "wrangler@4", ...args], wranglerPath);
    return {
      label,
      ok: result.ok,
      detail: result.output.trim().split("\n").slice(-2).join(" ").slice(0, 160),
      id: result.output.match(UUID_RE)?.[0],
    };
  };

  const pair = (kind: string, name: string, command: string[]): void => {
    const prod = create(`${kind} production`, [...command, `${options.projectName}-${name}`]);
    const staging = create(`${kind} staging`, [...command, `${options.projectName}-${name}-staging`]);
    config = bindNext(config, prod.id);
    config = bindNext(config, staging.id);
    results.push({ ...prod, detail: summary(prod) }, { ...staging, detail: summary(staging) });
  };

  if (selected.includes("d1")) {
    pair("D1", "db", ["d1", "create"]);
  }
  if (selected.includes("r2") && has("r2")) {
    results.push(create("R2 production", ["r2", "bucket", "create", `${options.projectName}-uploads`]));
    results.push(create("R2 staging", ["r2", "bucket", "create", `${options.projectName}-uploads-staging`]));
  }
  if (selected.includes("kv") && has("kv")) {
    pair("KV", "kv", ["kv", "namespace", "create"]);
  }
  if (selected.includes("queue") && has("queues")) {
    results.push(create("Queue production", ["queues", "create", `${options.projectName}-jobs`]));
    results.push(create("Queue staging", ["queues", "create", `${options.projectName}-jobs-staging`]));
  }

  await writeFile(configPath, config, "utf8");
  return results;
}
