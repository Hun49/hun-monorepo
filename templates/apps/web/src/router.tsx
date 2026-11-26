__IF_AUTH__
import { createRootRoute, createRoute, createRouter, redirect } from "@tanstack/react-router";
__ENDIF_AUTH__
__IF_NOT_AUTH__
import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
__ENDIF_NOT_AUTH__
import { AppShell } from "./components/AppShell.js";
import { Home } from "./features/home/Home.js";
__IF_AUTH__
import { SignInPage } from "./features/auth/SignInPage.js";
import { SignUpPage } from "./features/auth/SignUpPage.js";
import { UsersPage } from "./features/users/UsersPage.js";
import { authClient } from "./lib/auth-client.js";
__ENDIF_AUTH__

const rootRoute = createRootRoute({
  component: AppShell,
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">404 — page not found</h1>
      <a className="mt-4 inline-block text-sky-400" href="/">
        Go home
      </a>
    </main>
  ),
});

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Home });
__IF_AUTH__
const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sign-in",
  component: SignInPage,
});
const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sign-up",
  component: SignUpPage,
});
const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/users",
  component: UsersPage,
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (data === null) throw redirect({ to: "/sign-in" });
  },
});
__ENDIF_AUTH__

const routeTree = rootRoute.addChildren([
  indexRoute,
__IF_AUTH__
  signInRoute,
  signUpRoute,
  usersRoute,
__ENDIF_AUTH__
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
