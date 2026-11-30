import tokens from "../tokens.json" with { type: "json" };

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type ThemePalette = typeof tokens.light;
export type ThemeTokenKey = keyof ThemePalette;

export const themeTokens = {
  light: tokens.light,
  dark: tokens.dark,
} as const;

export const THEME_TOKEN_KEYS = Object.keys(tokens.light) as ThemeTokenKey[];

export const THEME_START_MARKER = "/* BEGIN GENERATED THEME TOKENS */";
export const THEME_END_MARKER = "/* END GENERATED THEME TOKENS */";

export function renderWebThemeBlock(): string {
  const themeLines = THEME_TOKEN_KEYS.map((key) => `  --color-${key}: var(--${key});`);
  const lightLines = THEME_TOKEN_KEYS.map((key) => `  --${key}: ${tokens.light[key]};`);
  const darkLines = THEME_TOKEN_KEYS.map((key) => `  --${key}: ${tokens.dark[key]};`);

  return [
    THEME_START_MARKER,
    "@theme {",
    ...themeLines,
    "}",
    "",
    ":root {",
    ...lightLines,
    "}",
    "",
    ".dark {",
    ...darkLines,
    "}",
    THEME_END_MARKER,
  ].join("\n");
}

export function renderMobileThemeBlock(): string {
  const lightLines = THEME_TOKEN_KEYS.map((key) => `      --color-${key}: ${tokens.light[key]};`);
  const darkLines = THEME_TOKEN_KEYS.map((key) => `      --color-${key}: ${tokens.dark[key]};`);

  return [
    THEME_START_MARKER,
    "@layer theme {",
    "  :root {",
    "    @variant light {",
    ...lightLines,
    "    }",
    "",
    "    @variant dark {",
    ...darkLines,
    "    }",
    "  }",
    "}",
    THEME_END_MARKER,
  ].join("\n");
}

export function replaceThemeBlock(existingCss: string, block: string): string {
  const start = existingCss.indexOf(THEME_START_MARKER);
  const end = existingCss.indexOf(THEME_END_MARKER);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("Missing GENERATED THEME TOKENS markers in stylesheet");
  }
  const before = existingCss.slice(0, start);
  const after = existingCss.slice(end + THEME_END_MARKER.length);
  return `${before}${block}${after}`;
}
