import { Button, Card, Field, Input } from "@repo/ui";
import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient, signIn } from "../../lib/auth-client.js";

export function SignInPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(event.currentTarget);
    const result = await signIn.email({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Sign in failed");
      return;
    }
    await authClient.getSession();
    navigate("/users");
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Field htmlFor="email" label="Email">
            <Input autoComplete="email" id="email" name="email" required type="email" />
          </Field>
          <Field htmlFor="password" label="Password">
            <Input
              autoComplete="current-password"
              id="password"
              name="password"
              required
              type="password"
            />
          </Field>
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          <Button className="w-full" disabled={busy} type="submit">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-slate-400">
          No account?{" "}
          <Link className="text-sky-400" to="/sign-up">
            Create one
          </Link>
        </p>
      </Card>
    </main>
  );
}
