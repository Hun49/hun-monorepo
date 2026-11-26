import { Link } from "@tanstack/react-router";
import { HealthCard } from "../health/HealthCard.js";

export function Home() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-16">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">__PROJECT_NAME_TITLE__</h1>
        <p className="mt-2 text-slate-400">
          React, Hono, Drizzle and Better Auth on Cloudflare — ready for agents.
        </p>
      </div>
      <HealthCard />
      <nav className="flex gap-4 text-sm text-sky-400">
        <Link to="/sign-in">Sign in</Link>
        <Link to="/sign-up">Create account</Link>
        <Link to="/users">Users (protected)</Link>
      </nav>
    </main>
  );
}
