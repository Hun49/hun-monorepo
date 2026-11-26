import { Button, Card, Field, Input } from "@repo/ui";
import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient, signUp } from "../../lib/auth-client.js";

export function SignUpPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirmation = String(data.get("confirmation") ?? "");
    if (password !== confirmation) {
      setBusy(false);
      setError("Passwords do not match");
      return;
    }
    const result = await signUp.email({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password,
    });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Sign up failed");
      return;
    }
    await authClient.getSession();
    navigate("/users");
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card>
        <h1 className="text-2xl font-semibold">Create account</h1>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Field htmlFor="name" label="Name">
            <Input autoComplete="name" id="name" name="name" required />
          </Field>
          <Field htmlFor="email" label="Email">
            <Input autoComplete="email" id="email" name="email" required type="email" />
          </Field>
          <Field htmlFor="password" label="Password">
            <Input
              autoComplete="new-password"
              id="password"
              minLength={8}
              name="password"
              required
              type="password"
            />
          </Field>
          <Field htmlFor="confirmation" label="Confirm password">
            <Input
              autoComplete="new-password"
              id="confirmation"
              name="confirmation"
              required
              type="password"
            />
          </Field>
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          <Button className="w-full" disabled={busy} type="submit">
            {busy ? "Creating…" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-slate-400">
          Already registered?{" "}
          <Link className="text-sky-400" to="/sign-in">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
