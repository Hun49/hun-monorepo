import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "./Button.js";

export type ThemeChoice = "light" | "dark" | "system";

const NEXT_MODE: Record<ThemeChoice, ThemeChoice> = {
  system: "light",
  light: "dark",
  dark: "system",
};

const LABEL_BY_MODE: Record<ThemeChoice, string> = {
  system: "Theme: system (switch to light)",
  light: "Theme: light (switch to dark)",
  dark: "Theme: dark (switch to system)",
};

export function ThemeToggle({
  mode,
  onChange,
}: {
  mode: ThemeChoice;
  onChange: (next: ThemeChoice) => void;
}) {
  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;
  return (
    <Button
      aria-label={LABEL_BY_MODE[mode]}
      onClick={() => onChange(NEXT_MODE[mode])}
      size="icon"
      title={LABEL_BY_MODE[mode]}
      variant="secondary"
    >
      <Icon aria-hidden="true" size={16} />
    </Button>
  );
}
