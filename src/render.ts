import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

export type Tokens = Record<string, string>;
export type Flags = Record<string, boolean>;

const SKIP_NAMES = new Set([".DS_Store", "Thumbs.db"]);
const CONDITION_RE = /__IF_([A-Z0-9_]+)__\r?\n([\s\S]*?)__ENDIF_\1__\r?\n?/g;

export function renderText(input: string, tokens: Tokens, flags: Flags = {}): string {
  let output = input;
  for (const [key, value] of Object.entries(tokens)) {
    output = output.replaceAll(`__${key}__`, value);
  }
  output = output.replace(CONDITION_RE, (_match, name: string, body: string) =>
    flags[name] === true ? body : "",
  );
  return output;
}

export interface CopyOptions {
  dryRun: boolean;
  overwrite?: boolean;
  flags?: Flags;
  shouldSkip?: (relativePath: string) => boolean;
}

export async function copyTemplate(
  source: string,
  destination: string,
  tokens: Tokens,
  options: CopyOptions,
  base: string = destination,
): Promise<string[]> {
  const written: string[] = [];
  const entries = await readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const srcPath = join(source, entry.name);
    const dstPath = join(destination, renderText(entry.name, tokens, options.flags));
    const relPath = relative(base, dstPath);

    if (options.shouldSkip?.(relPath)) continue;

    if (entry.isDirectory()) {
      written.push(...(await copyTemplate(srcPath, dstPath, tokens, options, base)));
      continue;
    }
    if (!entry.isFile()) continue;
    if (!(await stat(srcPath)).isFile()) continue;

    const contents = renderText(await readFile(srcPath, "utf8"), tokens, options.flags);
    written.push(relPath);
    if (options.dryRun) continue;
    if (!options.overwrite && (await fileExists(dstPath))) {
      throw new Error(`Refusing to overwrite existing file: ${dstPath}`);
    }
    await mkdir(dirname(dstPath), { recursive: true });
    await writeFile(dstPath, contents, "utf8");
  }
  return written;
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}
