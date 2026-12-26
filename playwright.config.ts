import { defineConfig, devices } from "@playwright/test";

const localURL = "http://localhost:4173";
// Set E2E_BASE_URL to test a deployed site instead of a local production build.
const deployedURL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: deployedURL ?? localURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: deployedURL
    ? undefined
    : {
        command: "pnpm build && pnpm preview --port 4173 --strictPort",
        url: localURL,
        timeout: 120_000,
      },
});
