import { Alert, Button, Spinner } from "@repo/ui";
__IF_AUTH__
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from "@tanstack/react-router";
__ENDIF_AUTH__
__IF_NOT_AUTH__
import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
__ENDIF_NOT_AUTH__
import { AppShell } from "./components/AppShell.js";
import { Home } from "./features/home/Home.js";
__IF_AUTH__
import { authClient } from "./lib/auth-client.js";
__ENDIF_AUTH__

const rootRoute = createRootRoute({
  component: AppShell,
  pendingComponent: () => (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <Spinner />
    </div>
  ),
  errorComponent: ({ reset }) => (
    <main className="mx-auto max-w-md px-6 py-16">
      <Alert variant="destructive">
        <p className="font-medium">Unable to load this route.</p>
        <Button className="mt-3" onClick={() => reset()} size="sm" variant="secondary">
          Try again
        </Button>
      </Alert>
    </main>
  ),
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold text-foreground">404 — page not found</h1>
      <a className="mt-4 inline-block text-sm font-medium text-info hover:underline" href="/">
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
  component: lazyRouteComponent(() => import("./features/auth/SignInPage.js"), "SignInPage"),
});
const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sign-up",
  component: lazyRouteComponent(() => import("./features/auth/SignUpPage.js"), "SignUpPage"),
});
const itemsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/items",
  component: lazyRouteComponent(() => import("./features/items/ItemsPage.js"), "ItemsPage"),
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (data === null) throw redirect({ to: "/sign-in" });
  },
});
__ENDIF_AUTH__

__IF_AUTH__
const routeTree = rootRoute.addChildren([indexRoute, signInRoute, signUpRoute, itemsRoute]);
__ENDIF_AUTH__
__IF_NOT_AUTH__
const routeTree = rootRoute.addChildren([indexRoute]);
__ENDIF_NOT_AUTH__

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
