import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const repoRoot = resolve(pkgRoot, "..", "..");
const tokens = JSON.parse(readFileSync(resolve(pkgRoot, "tokens.json"), "utf8"));

const START = "/* BEGIN GENERATED THEME TOKENS */";
const END = "/* END GENERATED THEME TOKENS */";
const keys = Object.keys(tokens.light);

function renderWebBlock() {
  return [
    START,
    "@theme {",
    ...keys.map((key) => `  --color-${key}: var(--${key});`),
    "}",
    "",
    ":root {",
    ...keys.map((key) => `  --${key}: ${tokens.light[key]};`),
    "}",
    "",
    ".dark {",
    ...keys.map((key) => `  --${key}: ${tokens.dark[key]};`),
    "}",
    END,
  ].join("\n");
}

function renderMobileBlock() {
  return [
    START,
    "@layer theme {",
    "  :root {",
    "    @variant light {",
    ...keys.map((key) => `      --color-${key}: ${tokens.light[key]};`),
    "    }",
    "",
    "    @variant dark {",
    ...keys.map((key) => `      --color-${key}: ${tokens.dark[key]};`),
    "    }",
    "  }",
    "}",
    END,
  ].join("\n");
}

function syncFile(relativePath, block) {
  const fullPath = resolve(repoRoot, relativePath);
  if (!existsSync(fullPath)) return;
  const content = readFileSync(fullPath, "utf8");
  const start = content.indexOf(START);
  const end = content.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Missing theme markers in ${relativePath}`);
  }
  const updated = `${content.slice(0, start)}${block}${content.slice(end + END.length)}`;
  writeFileSync(fullPath, updated, "utf8");
}

syncFile("apps/web/src/styles.css", renderWebBlock());
syncFile("apps/mobile/global.css", renderMobileBlock());
console.log("Synced Light & Dark theme tokens from packages/theme/tokens.json.");
