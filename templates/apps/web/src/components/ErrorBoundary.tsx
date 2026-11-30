import { Alert, Button } from "@repo/ui";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportClientError } from "../lib/error-reporter.js";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    reportClientError(error, { componentStack: info.componentStack ?? "" });
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <Alert variant="destructive">
          <p className="font-medium">Something went wrong.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            The issue has been recorded. Reload the page to continue.
          </p>
          <Button
            className="mt-3"
            onClick={() => window.location.reload()}
            size="sm"
            variant="secondary"
          >
            Reload page
          </Button>
        </Alert>
      </main>
    );
  }
}
