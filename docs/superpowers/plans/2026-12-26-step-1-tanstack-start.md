# Step 1: TanStack Start on Cloudflare Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the existing pages with server rendering from a Cloudflare Worker at `patrikiden.se`.

**Architecture:** TanStack Start replaces the client-only entry (`index.html` and `src/main.tsx`). The current route files, layout and feature folders stay. The Cloudflare Vite plugin runs the same Worker runtime locally and in production.

**Tech Stack:** React 19, Vite 8, TanStack Start, Cloudflare Vite plugin, Wrangler, Playwright, pnpm

> **Changed during implementation:** Cloudflare Vite plugin v2 replaced Wrangler. Read
> `cloudflare.config.ts` where this plan says `wrangler.jsonc`, `workersDev` for `workers_dev`,
> `domains: ["patrikiden.se"]` for `routes`, and `cf auth login` for `wrangler login`. Build output
> is in `.cloudflare/output`.

**Spec:** `docs/superpowers/specs/2026-12-26-portfolio-architecture-design.md`, build order step 1

## Global Constraints

- "Secrets never reach the browser."
- "Existing uncommitted theme work must be preserved."
- "The query client is created per request on the server, never shared between visitors."
- "The saved theme must be applied before first paint, without a hydration mismatch."
- "Missing or unpublished content returns a real 404 status."
- Never print, commit or copy values from `.env`.
- Node 22.19 or newer. Use pnpm only.
- `pnpm typecheck`, `pnpm lint`, `pnpm test:e2e` and `pnpm build` pass before each commit from Task 2 on.

## Review Focus

Each line is covered by a test in the named task.

1. Opening `/blog` directly or refreshing it shows the page, not a 404 (Task 2).
2. A visitor with a saved dark theme gets no light flash or hydration error (Task 2).
3. An unknown address returns HTTP 404 with a way home, not a blank 200 page (Task 2).
4. Changing the theme in one tab updates another open tab (Task 2).
5. A visitor opening `/admin/projects` directly gets a 404 and no dashboard markup (Task 3).

## Decisions for this step

- `/admin` and `/login` return 404 in production until step 2 adds real authentication. They stay
  open in local development, where they contain only placeholders. This replaces the current
  guard, which calls a missing API.
- Placeholder text such as `Hello "/_site/blog"!` becomes a heading and "Coming soon."
- Vitest is added in step 2, when there is server logic to unit test.
- Metadata per page belongs to step 6. This step keeps the current site title and icons.

## File Structure

| File | Change |
|---|---|
| `vite.config.ts` | Replace the Router plugin with Cloudflare and Start plugins |
| `wrangler.jsonc` | Create Worker configuration |
| `src/router.tsx` | Replaces `src/app/router.ts` |
| `src/routes/__root.tsx` | Owns the HTML document, icons, theme script and 404 page |
| `src/app/providers/app-providers.tsx` | Query client per app instance |
| `src/lib/theme-script.ts` | Create; theme code that runs before first paint |
| `src/components/shared/not-found.tsx` | Create; 404 content |
| `src/lib/require-local-dev.ts` | Create; closes unfinished routes in production |
| `playwright.config.ts`, `e2e/*.spec.ts` | Create browser tests |
| `index.html`, `src/main.tsx`, `src/app/router.ts` | Delete after their contents have moved |

---

### Task 1: Save existing work and clean up configuration

**Files:**
- Modify: `.gitignore`, `.env.example`, `.env`, `package.json`
- Untrack: `.tanstack/tmp/`

**Interfaces:**
- Produces: branch `step-1-tanstack-start`; server-only names `RESEND_API_KEY` and `CONTACT_TO_EMAIL`

- [ ] **Step 1: Create the branch and commit the owner's theme work on its own**

```bash
git switch -c step-1-tanstack-start
git add src/components/shared/layout/site-header.tsx src/lib/theme-sync.ts src/main.tsx
git commit -m "feat: sync theme between tabs"
```

- [ ] **Step 2: Commit the design and plan**

```bash
git add docs/superpowers
git commit -m "docs: add architecture design and step 1 plan"
```

- [ ] **Step 3: Rename the exposed variables**

In both `.env` and `.env.example`, rename only the keys: `VITE_RESEND_API_KEY` to
`RESEND_API_KEY`, and `VITE_EMAIL` to `CONTACT_TO_EMAIL`. Keep `VITE_NEON_AUTH_URL` until step 2,
because the login page uses it.

Run: `grep -c "^VITE_RESEND" .env .env.example`
Expected: `0` for both files

- [ ] **Step 4: Ignore generated files**

Add `.tanstack`, `.wrangler`, `.dev.vars*`, `worker-configuration.d.ts`, `test-results` and
`playwright-report` to `.gitignore`. Run `git rm -r --cached .tanstack`.

- [ ] **Step 5: Remove Axios and verify**

Run: `pnpm remove axios`, then `pnpm typecheck` and `pnpm lint`
Expected: both pass; no file in `src` imports Axios

- [ ] **Step 6: Commit**

```bash
git add .gitignore .env.example package.json pnpm-lock.yaml
git commit -m "chore: make Resend settings server-only and clean up"
```

### Task 2: Move to TanStack Start

**Files:**
- Create: `wrangler.jsonc`, `src/router.tsx`, `src/lib/theme-script.ts`,
  `src/components/shared/not-found.tsx`, `playwright.config.ts`, `e2e/site.spec.ts`,
  `e2e/theme.spec.ts`
- Modify: `vite.config.ts`, `package.json`, `tsconfig.node.json`, `eslint.config.js`,
  `src/routes/__root.tsx`, `src/app/providers/app-providers.tsx`, `src/styles/index.css`,
  `src/components/shared/theme-toggle.tsx`, `src/routes/_site.{projects,blog,bio,contact}.tsx`
- Delete: `index.html`, `src/main.tsx`, `src/app/router.ts`

**Interfaces:**
- Consumes: `initThemeSync(): () => void` from `src/lib/theme-sync.ts`
- Produces: `getRouter()` from `src/router.tsx`; `themeScript: string` from
  `src/lib/theme-script.ts`; `NotFound()` from `src/components/shared/not-found.tsx`;
  scripts `test:e2e` and `deploy`

- [ ] **Step 1: Install packages**

```bash
pnpm add @tanstack/react-start
pnpm add -D --allow-build=esbuild,workerd,sharp @cloudflare/vite-plugin wrangler @playwright/test
pnpm remove @tanstack/router-plugin
pnpm exec playwright install chromium
```

- [ ] **Step 2: Configure Playwright**

In `playwright.config.ts`, use `testDir: "e2e"`, Chromium only, `fullyParallel: true` and
`baseURL: "http://localhost:4173"`. Its `webServer` command is
`pnpm build && pnpm preview --port 4173 --strictPort`, with a 120-second timeout. Add the script
`"test:e2e": "playwright test"`, and include `playwright.config.ts` and `e2e` in
`tsconfig.node.json`, adding `DOM` to its `lib`.

- [ ] **Step 3: Write the failing page tests in `e2e/site.spec.ts`**

```ts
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
    await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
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
```

- [ ] **Step 4: Write the failing theme tests in `e2e/theme.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("saved dark theme applies without app JavaScript or hydration errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));

  await page.goto("/");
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
```

- [ ] **Step 5: Run the tests to see them fail**

Run: `pnpm test:e2e`
Expected: FAIL; the current app sends an empty page without JavaScript and returns 200 for unknown
addresses

- [ ] **Step 6: Configure Start and the Worker**

In `vite.config.ts`, keep the `@` alias and use this plugin order:

```ts
plugins: [
  cloudflare({ viteEnvironment: { name: "ssr" } }),
  tanstackStart(),
  react(),
  tailwindcss(),
],
```

`tanstackStart` comes from `@tanstack/react-start/plugin/vite`, and `cloudflare` from
`@cloudflare/vite-plugin`. Create `wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "portfolio",
  "compatibility_date": "2026-12-26",
  "main": "@tanstack/react-start/server-entry",
  "workers_dev": true,
  "observability": { "enabled": true }
}
```

If the installed Worker runtime rejects that date, use the newest date its error message says it
supports. Set `"dev": "vite dev"`, `"build": "vite build && tsc -b"` and
`"deploy": "pnpm build && wrangler deploy"`. Vite runs first because it generates the route tree.

- [ ] **Step 7: Move the router**

Create `src/router.tsx` exporting `getRouter()`. It returns a new router on every call with the
existing options: `routeTree`, `defaultPreload: "intent"` and `scrollRestoration: true`. Register
its type as `ReturnType<typeof getRouter>`. Delete `src/app/router.ts`.

- [ ] **Step 8: Make the query client request-safe**

In `AppProviders`, move the existing `QueryClient` options into `createQueryClient()` and create
the client with `useState(createQueryClient)`. There must be no module-level client.

- [ ] **Step 9: Move the HTML document into the root route**

- `src/lib/theme-script.ts` exports the inline script from `index.html` unchanged, as a string.
- `head()` in `__root.tsx` contains every meta tag, title, icon and manifest link from
  `index.html`, plus the stylesheet imported with `@/styles/index.css?url`.
- The document is `<html lang="en" suppressHydrationWarning>`. Its `<head>` contains the inline
  theme script followed by `<HeadContent />`. Its `<body>` contains the app followed by
  `<Scripts />`.
- `RootLayout` calls `initThemeSync` in `useEffect` and returns its cleanup function.
- Set `notFoundComponent: NotFound`. `NotFound` shows the `h1` "Page not found" and a router link
  "Back to home".
- Move the three font imports from `main.tsx` to `@import` lines at the top of `index.css`.
- Update the comment in `theme-toggle.tsx` to refer to `theme-script.ts`.
- Delete `index.html` and `src/main.tsx`.

- [ ] **Step 10: Replace the four public placeholders**

Projects, Blog, Bio and Contact each render `<section className="py-16">` with an `h1` using the
home page's heading classes and the page name, followed by the paragraph "Coming soon." in
`text-muted-foreground`.

- [ ] **Step 11: Run all checks**

Add `.wrangler` and `worker-configuration.d.ts` to ESLint's global ignores.

Run: `pnpm test:e2e`, then `pnpm typecheck` and `pnpm lint`
Expected: all pass

- [ ] **Step 12: Compare the site in the browser**

Run `pnpm dev`. Check the home page at desktop and mobile widths in both themes, and open the
mobile menu.
Expected: same fonts, colours and layout as before; no console errors

- [ ] **Step 13: Commit**

```bash
git add -A
git status --short   # confirm that no .env or generated file is listed
git commit -m "feat: move to TanStack Start on Cloudflare Workers"
```

### Task 3: Close unfinished private pages

**Files:**
- Create: `src/lib/require-local-dev.ts`, `e2e/private.spec.ts`
- Modify: `src/routes/admin.tsx`, `src/routes/login.tsx`,
  `src/features/dashboard/components/dashboard-sidebar.tsx`
- Delete: `src/routes/admin.users.tsx`

**Interfaces:**
- Consumes: the root `NotFound` page from Task 2
- Produces: `requireLocalDev(): void`, which throws `notFound()` when `import.meta.env.PROD` is
  true. Step 2 replaces it with `requireAdmin`.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm test:e2e e2e/private.spec.ts`
Expected: FAIL for at least `/login`, which returns 200

- [ ] **Step 3: Implement `requireLocalDev(): void` and use it**

Call it from `beforeLoad` in both `admin.tsx` and `login.tsx`. Remove the session check and the
`/api/admin/me` request from `admin.tsx`. Delete the Users route and its sidebar link.

- [ ] **Step 4: Run all checks**

Run: `pnpm test:e2e`, then `pnpm typecheck` and `pnpm lint`
Expected: all pass

- [ ] **Step 5: Check the browser bundle for server settings**

Run: `grep -rlE "RESEND_API_KEY|DATABASE_URL|postgres(ql)?://" dist/client`
Expected: no files listed

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: close admin pages until authentication is ready"
```

### Task 4: Deploy to a temporary Cloudflare address

**Files:** none expected

**Interfaces:**
- Consumes: `pnpm run deploy` from Task 2
- Produces: a working `*.workers.dev` address

- [ ] **Step 1: Owner signs in to Cloudflare**

The owner runs `pnpm exec wrangler login` and completes sign-in and consent personally.

Run: `pnpm exec wrangler whoami`
Expected: the owner's account is shown

- [ ] **Step 2: Get the owner's explicit approval, then deploy**

This puts the site on the public internet. If Cloudflare needs a `workers.dev` name, the owner
chooses it.

Run: `pnpm run deploy`
Expected: deployment succeeds and prints an address

- [ ] **Step 3: Check the live site**

Let `playwright.config.ts` read `E2E_BASE_URL`. When it is set, use it as `baseURL` and do not
start a local server.

Run: `E2E_BASE_URL=<printed address> pnpm test:e2e`
Expected: every test passes against the deployed Worker

- [ ] **Step 4: Commit**

```bash
git add playwright.config.ts
git commit -m "test: allow browser tests against a deployed site"
```

### Task 5: Connect `patrikiden.se`

**Files:**
- Modify: `wrangler.jsonc`

**Interfaces:**
- Consumes: the verified Worker from Task 4
- Produces: `https://patrikiden.se`

- [ ] **Step 1: Owner adds the domain to Cloudflare**

If it is not already there, the owner adds `patrikiden.se` in Cloudflare and changes the
nameservers at the registrar. If DNSSEC is on at the registrar, it must be turned off before the
nameserver change and can be enabled again through Cloudflare afterwards. Continue when Cloudflare
shows the domain as Active.

- [ ] **Step 2: Check existing DNS records**

The owner checks for records on `patrikiden.se`. A CNAME on that exact name blocks the custom
domain. Do not delete any record without the owner's approval, and leave email records alone.

- [ ] **Step 3: Configure the domain**

Add this to `wrangler.jsonc`, and set `workers_dev` to `false` so the site has one public address:

```jsonc
"routes": [{ "pattern": "patrikiden.se", "custom_domain": true }]
```

- [ ] **Step 4: Get the owner's explicit approval, then deploy and verify**

Run: `pnpm run deploy`, then `E2E_BASE_URL=https://patrikiden.se pnpm test:e2e`
Expected: every test passes over HTTPS. A new certificate can take a while to become ready.

- [ ] **Step 5: Commit**

```bash
git add wrangler.jsonc
git commit -m "chore: serve the site from patrikiden.se"
```

`www.patrikiden.se` is a separate hostname and is not included. It can be added later as a redirect
in Cloudflare.

## Done when

- All five public pages are server-rendered at `https://patrikiden.se`.
- Theme behaviour and appearance match the current site.
- Unknown and private addresses return 404.
- No server setting appears in the browser bundle.
- The branch is ready for the owner to review and merge.
