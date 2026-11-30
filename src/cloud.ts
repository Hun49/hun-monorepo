import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Options } from "./options.js";

export const CLOUD_RESOURCES = ["d1", "r2", "kv", "queue"] as const;
export type CloudResource = (typeof CLOUD_RESOURCES)[number];

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export const CLOUD_PLACEHOLDERS = {
  d1Prod: "REPLACE_WITH_D1_PROD_ID",
  d1Staging: "REPLACE_WITH_D1_STAGING_ID",
  kvProd: "REPLACE_WITH_KV_PROD_ID",
  kvStaging: "REPLACE_WITH_KV_STAGING_ID",
} as const;

export interface CommandResult {
  label: string;
  ok: boolean;
  detail: string;
  id: string | undefined;
}

function runCommand(command: string, args: string[], cwd: string): { ok: boolean; output: string } {
  const isWinBatch = process.platform === "win32" && (command === "npx" || command === "pnpm");
  const resolvedCommand = isWinBatch ? `${command}.cmd` : command;
  const result = spawnSync(resolvedCommand, args, { cwd, encoding: "utf8", timeout: 120_000 });
  return {
    ok: result.status === 0,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
}

export function hasLocalWrangler(): boolean {
  const probe = spawnSync(
    process.platform === "win32" ? "wrangler.cmd" : "wrangler",
    ["--version"],
    {
      encoding: "utf8",
      timeout: 5_000,
    },
  );
  return probe.status === 0;
}

function runWrangler(args: string[], cwd: string): { ok: boolean; output: string } {
  if (hasLocalWrangler()) {
    return runCommand("wrangler", args, cwd);
  }
  return runCommand("npx", ["-y", "wrangler@4", ...args], cwd);
}

export function isWranglerLoggedIn(): boolean {
  const result = runWrangler(["whoami"], process.cwd());
  return result.ok && /account|email|user/i.test(result.output);
}

export function bindWranglerIds(
  config: string,
  ids: Partial<Record<keyof typeof CLOUD_PLACEHOLDERS, string>>,
): string {
  let updated = config;
  for (const [key, placeholder] of Object.entries(CLOUD_PLACEHOLDERS) as [
    keyof typeof CLOUD_PLACEHOLDERS,
    string,
  ][]) {
    const id = ids[key];
    if (id) updated = updated.replace(placeholder, id);
  }
  return updated;
}

function lookupExistingId(
  kind: "d1" | "kv",
  resourceName: string,
  cwd: string,
): string | undefined {
  if (kind === "d1") {
    const listed = runWrangler(["d1", "list", "--json"], cwd);
    if (!listed.ok) return undefined;
    try {
      const items = JSON.parse(listed.output) as { name?: string; uuid?: string }[];
      return items.find((item) => item.name === resourceName)?.uuid;
    } catch {
      return undefined;
    }
  }
  const listed = runWrangler(["kv", "namespace", "list"], cwd);
  if (!listed.ok) return undefined;
  try {
    const items = JSON.parse(listed.output) as { title?: string; id?: string }[];
    return items.find((item) => item.title?.endsWith(resourceName))?.id;
  } catch {
    return undefined;
  }
}

function summary(result: CommandResult, reused: boolean): string {
  if (!result.ok) return "kept placeholder — create manually";
  if (result.id) return reused ? `reused existing ${result.id}` : `bound ${result.id}`;
  return reused ? "already exists" : "created";
}

export async function setupCloudResources(options: Options): Promise<CommandResult[]> {
  const wranglerPath = join(options.targetDir, "apps", "api");
  const configPath = join(wranglerPath, "wrangler.toml");
  const has = (name: string): boolean => options.features.includes(name as never);
  const selected = options.cloudResources;
  let config = await readFile(configPath, "utf8");
  const results: CommandResult[] = [];
  const boundIds: Partial<Record<keyof typeof CLOUD_PLACEHOLDERS, string>> = {};

  const provision = (
    label: string,
    args: string[],
    existingLookup?: { kind: "d1" | "kv"; name: string },
  ): CommandResult => {
    const result = runWrangler(args, wranglerPath);
    if (result.ok) {
      const parsed: CommandResult = {
        label,
        ok: true,
        detail: result.output.trim().split("\n").slice(-2).join(" ").slice(0, 160),
        id: result.output.match(UUID_RE)?.[0],
      };
      return { ...parsed, detail: summary(parsed, false) };
    }
    if (existingLookup && /already exists|duplicate/i.test(result.output)) {
      const existingId = lookupExistingId(existingLookup.kind, existingLookup.name, wranglerPath);
      const reusedResult: CommandResult = {
        label,
        ok: true,
        detail: "",
        id: existingId,
      };
      return { ...reusedResult, detail: summary(reusedResult, true) };
    }
    const failed: CommandResult = {
      label,
      ok: false,
      detail: "",
      id: undefined,
    };
    return { ...failed, detail: summary(failed, false) };
  };

  if (selected.includes("d1")) {
    const prodName = `${options.projectName}-db`;
    const stagingName = `${options.projectName}-db-staging`;
    const prod = provision("D1 production", ["d1", "create", prodName], {
      kind: "d1",
      name: prodName,
    });
    const staging = provision("D1 staging", ["d1", "create", stagingName], {
      kind: "d1",
      name: stagingName,
    });
    if (prod.id) boundIds.d1Prod = prod.id;
    if (staging.id) boundIds.d1Staging = staging.id;
    results.push(prod, staging);
  }
  if (selected.includes("r2") && has("r2")) {
    results.push(
      provision("R2 production", ["r2", "bucket", "create", `${options.projectName}-uploads`]),
    );
    results.push(
      provision("R2 staging", ["r2", "bucket", "create", `${options.projectName}-uploads-staging`]),
    );
  }
  if (selected.includes("kv") && has("kv")) {
    const prodName = `${options.projectName}-kv`;
    const stagingName = `${options.projectName}-kv-staging`;
    const prod = provision("KV production", ["kv", "namespace", "create", prodName], {
      kind: "kv",
      name: prodName,
    });
    const staging = provision("KV staging", ["kv", "namespace", "create", stagingName], {
      kind: "kv",
      name: stagingName,
    });
    if (prod.id) boundIds.kvProd = prod.id;
    if (staging.id) boundIds.kvStaging = staging.id;
    results.push(prod, staging);
  }
  if (selected.includes("queue") && has("queues")) {
    results.push(
      provision("Queue production", ["queues", "create", `${options.projectName}-jobs`]),
    );
    results.push(
      provision("Queue staging", ["queues", "create", `${options.projectName}-jobs-staging`]),
    );
  }

  config = bindWranglerIds(config, boundIds);
  await writeFile(configPath, config, "utf8");
  return results;
}
