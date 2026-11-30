import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  renderMobileThemeBlock,
  renderWebThemeBlock,
  THEME_END_MARKER,
  THEME_START_MARKER,
  themeTokens,
} from "../src/index.js";

const HEX_RE = /^#[0-9a-f]{6}$/i;

function extractBlock(css: string): string {
  const start = css.indexOf(THEME_START_MARKER);
  const end = css.indexOf(THEME_END_MARKER);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  return css.slice(start, end + THEME_END_MARKER.length);
}

describe("@repo/theme", () => {
  it("defines identical valid hex keys for light and dark themes", () => {
    const lightKeys = Object.keys(themeTokens.light).toSorted();
    const darkKeys = Object.keys(themeTokens.dark).toSorted();
    expect(lightKeys).toEqual(darkKeys);

    for (const key of lightKeys) {
      expect(themeTokens.light[key as keyof typeof themeTokens.light]).toMatch(HEX_RE);
      expect(themeTokens.dark[key as keyof typeof themeTokens.dark]).toMatch(HEX_RE);
    }
  });

  it("keeps apps/web and apps/mobile CSS synced with tokens.json", () => {
    const repoRoot = resolve(import.meta.dirname, "..", "..", "..");
    const webCss = resolve(repoRoot, "apps", "web", "src", "styles.css");
    if (existsSync(webCss)) {
      const content = readFileSync(webCss, "utf8");
      expect(extractBlock(content)).toBe(renderWebThemeBlock());
    }

    const mobileCss = resolve(repoRoot, "apps", "mobile", "global.css");
    if (existsSync(mobileCss)) {
      const content = readFileSync(mobileCss, "utf8");
      expect(extractBlock(content)).toBe(renderMobileThemeBlock());
    }
  });
});
