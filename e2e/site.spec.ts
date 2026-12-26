import { expect, test } from "@playwright/test";

const pages = [
  ["/", "Welcome to my portfolio"],
  ["/projects", "Projects"],
  ["/blog", "Blog"],
  ["/bio", "Bio"],
  ["/contact", "Contact"],
] as const;

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const [path, heading] of pages) {
    test(`${path} is server-rendered`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeVisible();
    });
  }

  test("an unknown address returns 404 and a link home", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Back to home" }),
    ).toHaveAttribute("href", "/");
  });
});

test("client navigation works and moves focus to main", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Blog" })
    .click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.locator("#main-content")).toBeFocused();
});
