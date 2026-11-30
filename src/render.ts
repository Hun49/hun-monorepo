import { chmod, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";

export type Tokens = Record<string, string>;
export type Flags = Record<string, boolean>;

const SKIP_NAMES = new Set([".DS_Store", "Thumbs.db"]);
const CONDITION_RE = /__IF_([A-Z0-9_]+)__\r?\n([\s\S]*?)__ENDIF_\1__\r?\n?/g;
const TOKEN_LOOKUP_RE = /__([A-Z][A-Z0-9_]*)__/g;

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".icns",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
  ".zip",
  ".wasm",
]);

function mapTemplateFilename(name: string): string {
  if (name === "_gitignore") return ".gitignore";
  return name;
}

export function isBinaryFile(filePath: string): boolean {
  return BINARY_EXTENSIONS.has(extname(filePath).toLowerCase());
}

export function renderText(input: string, tokens: Tokens, flags: Flags = {}): string {
  let output = input.replace(TOKEN_LOOKUP_RE, (match, key: string) =>
    Object.hasOwn(tokens, key) ? (tokens[key] ?? match) : match,
  );
  let previous: string;
  do {
    previous = output;
    output = output.replace(CONDITION_RE, (_match, name: string, body: string) => {
      if (!Object.hasOwn(flags, name)) {
        throw new Error(`Unknown template condition flag: __IF_${name}__`);
      }
      return flags[name] === true ? body : "";
    });
  } while (output !== previous);
  return output.replace(/\n{3,}/g, "\n\n");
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
    const mappedName = mapTemplateFilename(renderText(entry.name, tokens, options.flags));
    const dstPath = join(destination, mappedName);
    const relPath = relative(base, dstPath);

    if (options.shouldSkip?.(relPath)) continue;

    if (entry.isDirectory()) {
      written.push(...(await copyTemplate(srcPath, dstPath, tokens, options, base)));
      continue;
    }
    if (!entry.isFile()) continue;
    const srcStat = await stat(srcPath);
    if (!srcStat.isFile()) continue;

    written.push(relPath);
    if (options.dryRun) continue;
    if (!options.overwrite && (await fileExists(dstPath))) {
      throw new Error(`Refusing to overwrite existing file: ${dstPath}`);
    }
    await mkdir(dirname(dstPath), { recursive: true });

    if (isBinaryFile(srcPath)) {
      const buffer = await readFile(srcPath);
      await writeFile(dstPath, buffer);
    } else {
      const contents = renderText(await readFile(srcPath, "utf8"), tokens, options.flags);
      await writeFile(dstPath, contents, "utf8");
    }
    if ((srcStat.mode & 0o111) !== 0) {
      await chmod(dstPath, srcStat.mode & 0o777);
    }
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
