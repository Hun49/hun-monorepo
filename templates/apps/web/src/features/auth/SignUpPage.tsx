import { Alert, Button, Card, CardDescription, CardHeader, CardTitle, Field, Input } from "@repo/ui";
import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient, signUp } from "../../lib/auth-client.js";

export function SignUpPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | undefined>(undefined);

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", confirmation: "" },
    onSubmit: async ({ value }) => {
      setFormError(null);
      setConfirmError(undefined);
      if (value.password !== value.confirmation) {
        setConfirmError("Passwords do not match.");
        return;
      }
      const result = await signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
      });
      if (result.error) {
        setFormError(result.error.message ?? "Could not create account.");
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
          <CardTitle className="text-xl">Create account</CardTitle>
          <CardDescription>Create a personal account to manage your items.</CardDescription>
        </CardHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          {formError ? <Alert variant="destructive">{formError}</Alert> : null}
          <form.Field name="name">
            {(field) => (
              <Field htmlFor="name" label="Name">
                <Input
                  autoComplete="name"
                  id="name"
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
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
              <Field hint="At least 8 characters." htmlFor="password" label="Password">
                <Input
                  autoComplete="new-password"
                  id="password"
                  minLength={8}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                  type="password"
                  value={field.state.value}
                />
              </Field>
            )}
          </form.Field>
          <form.Field name="confirmation">
            {(field) => (
              <Field error={confirmError} htmlFor="confirmation" label="Confirm password">
                <Input
                  aria-invalid={confirmError !== undefined}
                  autoComplete="new-password"
                  id="confirmation"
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
                {isSubmitting ? "Creating…" : "Create account"}
              </Button>
            )}
          </form.Subscribe>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          Already registered?{" "}
          <Link className="font-medium text-info hover:underline" to="/sign-in">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
