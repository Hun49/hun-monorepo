import { Button, Card, Field, Input } from "@repo/ui";
import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { authClient, signUp } from "../../lib/auth-client.js";

export function SignUpPage() {
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", confirmation: "" },
    onSubmit: async ({ value }) => {
      if (value.password !== value.confirmation) return;
      const result = await signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
      });
      if (result.error) return;
      await authClient.getSession();
      await navigate({ to: "/users" });
    },
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card>
        <h1 className="text-2xl font-semibold">Create account</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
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
              <Field htmlFor="password" label="Password">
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
              <Field htmlFor="confirmation" label="Confirm password">
                <Input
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
