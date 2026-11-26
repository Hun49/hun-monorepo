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
