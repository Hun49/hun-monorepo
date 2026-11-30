import { expect, test } from "@playwright/test";

test("home page renders, reports API status, and toggles theme", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "__PROJECT_NAME_TITLE__" })).toBeVisible();
  await expect(page.getByText("API status")).toBeVisible();
  await expect(page.getByText("connected")).toBeVisible();

  await page.getByRole("button", { name: /Theme:/ }).click();
  await page.getByRole("button", { name: /Theme: light/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: /Theme: dark/ }).click();
  await page.getByRole("button", { name: /Theme: system/ }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});
__IF_AUTH__

test("protected page redirects anonymous visitors", async ({ page }) => {
  await page.goto("/items");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("a new user can sign up and manage private items", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("E2E User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("supersecret123");
  await page.getByLabel("Confirm password").fill("supersecret123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/items$/);
  await expect(page.getByRole("heading", { name: "My Workspace" })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  await page.getByLabel("Title").fill("First private item");
  await page.getByRole("button", { name: "Save item" }).click();
  await expect(page.getByText("First private item")).toBeVisible();
});
__ENDIF_AUTH__
