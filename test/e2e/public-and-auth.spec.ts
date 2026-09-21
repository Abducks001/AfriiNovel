import { test, expect } from "@playwright/test";

const readerEmail = process.env.E2E_READER_EMAIL;
const readerPassword = process.env.E2E_READER_PASSWORD;
const publisherEmail = process.env.E2E_PUBLISHER_EMAIL;
const publisherPassword = process.env.E2E_PUBLISHER_PASSWORD;

test("public SEO endpoints are available", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("/sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("<urlset");
});

test.describe("reader authorization boundaries", () => {
  test.skip(!readerEmail || !readerPassword, "Set E2E_READER_EMAIL and E2E_READER_PASSWORD");

  test("reader cannot access admin or publisher surfaces", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.getByLabel("Email").fill(readerEmail!);
    await page.getByLabel("Password").fill(readerPassword!);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/dashboard\/reader/);

    await page.goto("/admin");
    await expect(page.getByText("Access denied")).toBeVisible();
    await page.goto("/publisher");
    await expect(page.getByText("Access denied")).toBeVisible();
  });
});

test.describe("publisher authorization boundaries", () => {
  test.skip(!publisherEmail || !publisherPassword, "Set E2E_PUBLISHER_EMAIL and E2E_PUBLISHER_PASSWORD");

  test("publisher cannot access admin surfaces", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.getByLabel("Email").fill(publisherEmail!);
    await page.getByLabel("Password").fill(publisherPassword!);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/publisher/);

    await page.goto("/admin");
    await expect(page.getByText("Access denied")).toBeVisible();
  });
});
