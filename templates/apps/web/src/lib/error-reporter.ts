export interface ErrorReporter {
  captureException: (error: unknown, context?: Record<string, string>) => void;
}

const consoleReporter: ErrorReporter = {
  captureException(error, context) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      JSON.stringify({
        level: "error",
        message,
        context,
        timestamp: new Date().toISOString(),
      }),
    );
  },
};

let activeReporter: ErrorReporter = consoleReporter;

export function setErrorReporter(reporter: ErrorReporter): void {
  activeReporter = reporter;
}

export function reportClientError(error: unknown, context?: Record<string, string>): void {
  activeReporter.captureException(error, context);
}
