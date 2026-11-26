import { Link, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./features/auth/RequireAuth.js";
import { SignInPage } from "./features/auth/SignInPage.js";
import { SignUpPage } from "./features/auth/SignUpPage.js";
import { HealthCard } from "./features/health/HealthCard.js";
import { UsersPage } from "./features/users/UsersPage.js";

function Home() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-16">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">__PROJECT_NAME_TITLE__</h1>
        <p className="mt-2 text-slate-400">
          Hono + D1 + Drizzle + Better Auth + Vite, ready for Cloudflare and ready for agents.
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

function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">404 — page not found</h1>
      <Link className="mt-4 inline-block text-sky-400" to="/">
        Go home
      </Link>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/users" element={<UsersPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
