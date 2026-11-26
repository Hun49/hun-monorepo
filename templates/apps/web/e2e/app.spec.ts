import { expect, test } from "@playwright/test";

test("home page renders and reports API status", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "__PROJECT_NAME_TITLE__" })).toBeVisible();
  await expect(page.getByText("API status")).toBeVisible();
  await expect(page.getByText("connected")).toBeVisible();
});

test("protected page redirects anonymous visitors", async ({ page }) => {
  await page.goto("/users");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("a new user can sign up and see the protected page", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("E2E User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("supersecret123");
  await page.getByLabel("Confirm password").fill("supersecret123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/users$/);
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page.locator("li").filter({ hasText: email })).toBeVisible();
});
