import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, Button, cn, Field, Spinner, ThemeToggle } from "../src/index.js";

describe("@repo/ui", () => {
  it("merges Tailwind utilities cleanly via cn", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("defaults Button type to button and renders semantic variants", () => {
    const html = renderToStaticMarkup(<Button variant="destructive">Delete</Button>);
    expect(html).toContain('type="button"');
    expect(html).toContain("bg-destructive");
  });

  it("renders accessible Field error alert and Alert role", () => {
    const fieldHtml = renderToStaticMarkup(
      <Field error="Required field" htmlFor="email" label="Email">
        <input id="email" />
      </Field>,
    );
    expect(fieldHtml).toContain('role="alert"');
    expect(fieldHtml).toContain("Required field");

    const alertHtml = renderToStaticMarkup(<Alert variant="success">Saved</Alert>);
    expect(alertHtml).toContain('role="status"');
  });

  it("renders ThemeToggle with accessible label and semantic Spinner", () => {
    const html = renderToStaticMarkup(<ThemeToggle mode="system" onChange={() => {}} />);
    expect(html).toContain("Theme: system");
    expect(renderToStaticMarkup(<Spinner />)).toContain("<output");
  });
});
