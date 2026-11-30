import { ThemeToggle } from "@repo/ui";
import { Link, Outlet } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect } from "react";
import { applyThemeMode, useUIStore } from "../store/ui.js";

export function AppShell() {
  const navOpen = useUIStore((state) => state.navOpen);
  const toggleNav = useUIStore((state) => state.toggleNav);
  const themeMode = useUIStore((state) => state.themeMode);
  const setThemeMode = useUIStore((state) => state.setThemeMode);

  useEffect(() => {
    applyThemeMode(themeMode);
    if (themeMode !== "system") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeMode("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [themeMode]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            aria-expanded={navOpen}
            aria-label="Toggle navigation"
            className="text-muted-foreground hover:text-foreground md:hidden"
            onClick={toggleNav}
            type="button"
          >
            <Menu aria-hidden="true" size={20} />
          </button>
          <Link className="text-sm font-semibold tracking-tight text-foreground" to="/">
            __PROJECT_NAME_TITLE__
          </Link>
        </div>
        <ThemeToggle mode={themeMode} onChange={setThemeMode} />
      </header>
      {navOpen ? (
        <nav className="border-b border-border bg-surface px-6 py-3 text-sm md:hidden">
          <Link className="block py-1 text-muted-foreground hover:text-foreground" to="/">
            Home
          </Link>
__IF_AUTH__
          <Link className="block py-1 text-muted-foreground hover:text-foreground" to="/items">
            My items
          </Link>
__ENDIF_AUTH__
        </nav>
      ) : null}
      <Outlet />
    </div>
  );
}
