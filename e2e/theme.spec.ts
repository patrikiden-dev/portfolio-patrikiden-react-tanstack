import { expect, test } from "@playwright/test";

test("saved dark theme applies without app JavaScript or hydration errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  expect(errors).toEqual([]);

  // Block app bundles: only the inline script can apply the theme now.
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/blog");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("theme changes reach another open tab", async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto("/", { waitUntil: "networkidle" });
  await second.goto("/", { waitUntil: "networkidle" });
  await first.getByRole("button", { name: "Toggle theme" }).click();
  await expect(second.locator("html")).toHaveClass(/dark/);
});
