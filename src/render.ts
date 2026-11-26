import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

export type Tokens = Record<string, string>;

const SKIP_NAMES = new Set([".DS_Store", "Thumbs.db"]);

export function renderText(input: string, tokens: Tokens): string {
  let output = input;
  for (const [key, value] of Object.entries(tokens)) {
    output = output.replaceAll(`__${key}__`, value);
  }
  return output;
}

export async function copyTemplate(
  source: string,
  destination: string,
  tokens: Tokens,
  options: { dryRun: boolean; overwrite?: boolean },
  base: string = destination,
): Promise<string[]> {
  const written: string[] = [];
  const entries = await readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const srcPath = join(source, entry.name);
    const dstPath = join(destination, renderText(entry.name, tokens));

    if (entry.isDirectory()) {
      written.push(...(await copyTemplate(srcPath, dstPath, tokens, options, base)));
      continue;
    }
    if (!entry.isFile()) continue;

    const info = await stat(srcPath);
    if (!info.isFile()) continue;

    const contents = renderText(await readFile(srcPath, "utf8"), tokens);
    written.push(relative(base, dstPath));
    if (options.dryRun) continue;
    if (!options.overwrite) {
      const exists = await fileExists(dstPath);
      if (exists) throw new Error(`Refusing to overwrite existing file: ${dstPath}`);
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
