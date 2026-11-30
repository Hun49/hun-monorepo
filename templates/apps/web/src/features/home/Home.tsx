__IF_AUTH__
import { Link } from "@tanstack/react-router";
__ENDIF_AUTH__
import { HealthCard } from "../health/HealthCard.js";

export function Home() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">__PROJECT_NAME_TITLE__</h1>
        <p className="text-sm text-muted-foreground">
          Minimalist React, Hono, Drizzle and Cloudflare starter.
        </p>
      </div>
      <HealthCard />
__IF_AUTH__
      <nav className="flex gap-4 text-sm font-medium text-info">
        <Link className="hover:underline" to="/sign-in">
          Sign in
        </Link>
        <Link className="hover:underline" to="/sign-up">
          Create account
        </Link>
        <Link className="hover:underline" to="/items">
          My items (protected)
        </Link>
      </nav>
__ENDIF_AUTH__
    </main>
  );
}
