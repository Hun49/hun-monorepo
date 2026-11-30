import type { ThemeChoice } from "@repo/ui";
import { create } from "zustand";

function readInitialTheme(): ThemeChoice {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    // Ignore restricted storage environments.
  }
  return "system";
}

export function applyThemeMode(mode: ThemeChoice): void {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
}

interface UIState {
  navOpen: boolean;
  themeMode: ThemeChoice;
  toggleNav: () => void;
  setThemeMode: (mode: ThemeChoice) => void;
}

export const useUIStore = create<UIState>((set) => ({
  navOpen: false,
  themeMode: readInitialTheme(),
  toggleNav: () => set((state) => ({ navOpen: !state.navOpen })),
  setThemeMode: (themeMode) => {
    try {
      localStorage.setItem("theme", themeMode);
    } catch {
      // Ignore storage write errors.
    }
    applyThemeMode(themeMode);
    set({ themeMode });
  },
}));
