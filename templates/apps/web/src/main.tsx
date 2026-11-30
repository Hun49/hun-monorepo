import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./components/ErrorBoundary.js";
__IF_AUTH__
import { SessionProvider } from "./features/auth/SessionProvider.js";
__ENDIF_AUTH__
import { queryClient } from "./lib/query.js";
import { router } from "./router.js";
import "./styles.css";

const container = document.getElementById("root");
if (container === null) throw new Error("Missing #root element");

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
__IF_AUTH__
        <SessionProvider>
          <RouterProvider router={router} />
        </SessionProvider>
__ENDIF_AUTH__
__IF_NOT_AUTH__
        <RouterProvider router={router} />
__ENDIF_NOT_AUTH__
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
