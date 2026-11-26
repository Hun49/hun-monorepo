import { readFile } from "node:fs/promises";
import { join } from "node:path";

const TOKEN_RE = /__[A-Z][A-Z0-9_]*__/g;

export async function findUnresolvedTokens(root: string, files: readonly string[]): Promise<string[]> {
  const unresolved: string[] = [];
  for (const file of files) {
    const contents = await readFile(join(root, file), "utf8");
    const matches = contents.match(TOKEN_RE);
    if (matches && matches.length > 0) {
      unresolved.push(`${file}: ${[...new Set(matches)].join(", ")}`);
    }
  }
  return unresolved;
}
