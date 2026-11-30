import { Alert, Button, Card, CardDescription, CardHeader, CardTitle, Field, Input } from "@repo/ui";
import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient, signIn } from "../../lib/auth-client.js";

export function SignInPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setFormError(null);
      const result = await signIn.email(value);
      if (result.error) {
        setFormError(result.error.message ?? "Invalid email or password.");
        return;
      }
      await authClient.getSession();
      await navigate({ to: "/items" });
    },
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Sign in</CardTitle>
          <CardDescription>Access your workspace with your account credentials.</CardDescription>
        </CardHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          {formError ? <Alert variant="destructive">{formError}</Alert> : null}
          <form.Field name="email">
            {(field) => (
              <Field htmlFor="email" label="Email">
                <Input
                  autoComplete="email"
                  id="email"
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                  type="email"
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <Field htmlFor="password" label="Password">
                <Input
                  autoComplete="current-password"
                  id="password"
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                  type="password"
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button className="w-full" disabled={isSubmitting} type="submit">
                {isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            )}
          </form.Subscribe>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          No account?{" "}
          <Link className="font-medium text-info hover:underline" to="/sign-up">
            Create one
          </Link>
        </p>
      </Card>
    </main>
  );
}
