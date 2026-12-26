import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

const publicDir = ".cloudflare/output/v1/workers/default/assets";

test.skip(!!process.env.E2E_BASE_URL, "Reads the local production build");

test("public files contain no auth client or server settings", () => {
  const scripts = readdirSync(publicDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".js"));
  expect(scripts.length).toBeGreaterThan(0);

  const leaks = scripts.filter((file) => {
    const content = readFileSync(path.join(publicDir, file), "utf8");
    return (
      file.includes("auth-client") ||
      /neonauth|DATABASE_URL|RESEND_API_KEY|CONTACT_TO_EMAIL/i.test(content)
    );
  });
  expect(leaks).toEqual([]);
});
