import { expect, test } from "@playwright/test";

for (const path of [
  "/admin",
  "/admin/dashboard",
  "/admin/projects",
  "/admin/blog",
  "/admin/users",
  "/login",
]) {
  test(`${path} is closed in production`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain("Page not found");
    expect(html).not.toContain("Admin Panel");
    expect(html).not.toContain("Admin login");
  });
}
