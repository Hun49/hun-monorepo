import { Outlet } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useUIStore } from "../store/ui.js";

export function AppShell() {
  const navOpen = useUIStore((state) => state.navOpen);
  const toggleNav = useUIStore((state) => state.toggleNav);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 px-6 py-3">
        <button
          aria-label="Toggle navigation"
          className="text-slate-300 md:hidden"
          onClick={toggleNav}
          type="button"
        >
          <Menu aria-hidden="true" size={20} />
        </button>
        <span className="ml-3 text-sm text-slate-400">__PROJECT_NAME_TITLE__</span>
      </header>
      {navOpen ? <p className="px-6 py-2 text-xs text-slate-500">Navigation placeholder</p> : null}
      <Outlet />
    </div>
  );
}
