# Portfolio architecture design

Date: 2026-12-26
Status: approved 2026-12-26

Items marked **(proposed)** were chosen by Claude and have not been explicitly confirmed.

## Intent

A personal site at `patrikiden.se` with a landing page, projects, blog, bio and contact page. One
person, the owner, manages projects and articles through a protected dashboard with a Markdown
editor, without redeploying.

### Goals

- Public pages are server-rendered, so search engines and link previews see the real content.
- The owner can create, edit, preview, publish and unpublish projects and articles.
- Images can be uploaded from the dashboard.
- Secrets never reach the browser.
- One repository and one deployment.

### Non-goals for the first version **(proposed)**

- Comments, visitor accounts, newsletter, multiple authors or user management
- Automatic GitHub import
- Scheduled publishing, revision history, full-text search
- More than one language

### Must not happen

- A draft is visible to a visitor, including through a direct link or the sitemap.
- An admin action is protected only by a browser-side redirect.

## Approaches considered

| Approach | Trade-off | Result |
|---|---|---|
| **A. TanStack Start on a Cloudflare Worker** | Server rendering and backend in one app; some migration now | **Chosen by the owner** |
| B. Current SPA plus a small Worker API | Least change; weaker SEO and link previews | Rejected |
| C. SPA plus Neon Data API plus a Worker | Less CRUD code; security depends on database policies, and a Worker is still needed | Rejected |

## Architecture

```
Browser
  |
Cloudflare Worker (TanStack Start)
  |- public pages, server-rendered
  |- /admin pages and server functions, owner only
  |- /api/auth/*  -> Neon Auth
  |- content      -> Neon Postgres
  |- uploads      -> Cloudflare R2
  '- contact form -> Turnstile check -> Resend
```

- **Framework:** TanStack Start replaces the client-only entry point. Existing routes, layout and
  the `src/features` structure stay. Existing uncommitted theme work must be preserved.
- **Data loading:** route loaders and server functions, with TanStack Query for dashboard data that
  changes. The query client is created per request on the server, never shared between visitors.
- **Database access:** Drizzle ORM with the Neon serverless driver, server-side only **(proposed)**.
  Migrations are committed to the repository.
- **Forms:** TanStack Form, with Zod schemas shared by browser and server. The server always
  validates again.
- **Theme:** the saved theme must be applied before first paint, without a hydration mismatch.

## Routes

| Route | Purpose |
|---|---|
| `/` | Hero, featured projects, latest articles, links to bio and contact |
| `/projects`, `/projects/$slug` | Project list and details |
| `/blog`, `/blog/$slug` | Published articles, and one article |
| `/bio`, `/contact` | Bio, contact form and social links |
| `/login` | Owner sign-in |
| `/admin/dashboard` | Counts and recent drafts |
| `/admin/projects`, `/admin/projects/new`, `/admin/projects/$id` | Manage projects |
| `/admin/blog`, `/admin/blog/new`, `/admin/blog/$id` | Manage articles |
| `/sitemap.xml`, `/rss.xml` | Published content only |

`/admin` redirects to `/admin/dashboard`. `/admin/users` is removed. The blog list has pagination,
sorting by date and a category filter, all kept in the URL. Bio text lives in code **(proposed)**.

## Data model

Shared fields: `id` (UUID), `slug` (unique), `title`, `status` (`draft` or `published`),
`published_at`, `created_at`, `updated_at`.

- **articles:** shared fields plus `excerpt`, `content_md`, `cover_image_id`, `category`
- **projects:** shared fields plus `summary`, `description_md`, `technologies` (text array),
  `github_url`, `live_url`, `cover_image_id`, `featured`, `sort_order`
- **images:** `id`, `object_key`, `alt`, `width`, `height`, `content_type`, `size_bytes`,
  `created_at`

Article categories are Databases, Frontend, Backend, Architecture, Security, Testing, DevOps and
Other, as listed in `docs/todo-list.md`.

Rules **(proposed)**:

- `published_at` is set on first publish and kept if the item is unpublished and republished.
- Slugs are suggested from the title, with `å` and `ä` becoming `a` and `ö` becoming `o`. They can
  be edited until first publish, then are locked so links do not break.
- Deleting asks for confirmation and is permanent. Unpublish is the reversible alternative.

## Authentication and authorization

- Neon Auth stores the account and handles password hashing. Argon2 is not needed.
- Neon Auth is proxied through `/api/auth/*`, so the session cookie belongs to this site. This uses
  the server toolkit in `@neon/auth/server`.
- Every admin server function calls one shared `requireAdmin` check. It verifies the session on the
  server and compares the user's ID with `ADMIN_USER_ID`. It does not use `user.role`.
- The `/admin` route guard uses the same check, but only for navigation. It is not the security
  boundary.
- Public sign-up is disabled after the owner's account is created. The production domain is added
  to Neon Auth's trusted domains.
- Failed sign-in always shows the same message.

**Main risk:** Neon does not yet provide an official TanStack Start adapter, and the server toolkit
is in beta. Sign-in, session reading and sign-out are therefore proven on a deployed Worker before
any dashboard features are built. If the proxy does not work, the fallback is sending Neon's
short-lived JWT to server functions and verifying it with Neon's public keys. In that case,
admin data loads in the browser instead of during server rendering.

## Editor and Markdown

- CodeMirror with a toolbar for common formatting and image insertion, next to a live preview. On
  small screens, edit and preview are tabs.
- Preview and public pages use the same TanStack Markdown component, with TanStack Highlight for
  code blocks. Raw HTML stays escaped.
- Saving is explicit, and leaving with unsaved changes shows a warning **(proposed)**.
- The editor is loaded only on admin pages.

## Images

- Images go from the dashboard through the Worker to R2. `requireAdmin` runs before the upload is
  accepted.
- JPEG, PNG, WebP and AVIF up to 10 MB are accepted **(proposed)**. The server checks the file's
  actual content, not only its name. SVG is rejected because it can contain scripts.
- Object names are generated by the server. The original filename is not used.
- Images are served from `images.patrikiden.se` and resized with Cloudflare image transformations.
- Alt text is required, or the image is explicitly marked decorative.
- Unused images are not cleaned up automatically in the first version.

## Contact form

- Fields: name, email and message, validated with Zod.
- The Worker verifies Turnstile, applies a rate limit, then sends through Resend from an address on
  `patrikiden.se`. The visitor's address is set as reply-to.
- Messages are emailed, not stored **(proposed)**.
- On failure the visitor sees an error, and what they typed is kept.

## Text normalization

NFC normalization is part of the shared Zod schemas for names, titles, categories, search
parameters and slugs. Passwords, tokens and environment variables are never normalized.

## Configuration

| Name | Kind |
|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Secret; unpooled is for migrations only |
| `NEON_AUTH_URL` | Server setting |
| `NEON_AUTH_COOKIE_SECRET` | Secret, at least 32 random characters |
| `ADMIN_USER_ID` | Server setting |
| `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` | Secret |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Server setting |
| `VITE_TURNSTILE_SITE_KEY` | Public by design |

`VITE_RESEND_API_KEY`, `VITE_EMAIL` and `VITE_NEON_AUTH_URL` are replaced. Environment values are
validated at startup or first use. Production and local development use separate Neon branches and
R2 buckets.

## Errors and SEO

- Missing or unpublished content returns a real 404 status.
- Server errors show a friendly page. Details appear only in Worker logs.
- Failed dashboard saves keep the editor content.
- Every public page has a title, description, canonical URL and Open Graph data through Start's
  head support. A separate Helmet library is not needed.
- `/admin` and `/login` are marked `noindex`.
- A cookie banner is not planned while the site has only essential cookies and no analytics. This
  must be reconsidered if tracking is added.

## Dependencies

- **Add:** TanStack Start, Form, Markdown and Highlight; Drizzle; Neon serverless driver;
  CodeMirror; Cloudflare Vite plugin v2 and the `cf` CLI; Vitest and Playwright
- **Remove:** Axios
- **Do not add:** Argon2, Cloudinary, Helmet

## Testing

- **Unit:** schemas, NFC, slug generation, publishing rules and `requireAdmin`
- **Integration:** public queries never return drafts; every admin function rejects both signed-out
  users and signed-in users who are not the owner
- **Browser:** sign in, create a draft, confirm it is not public, publish it, view it, unpublish it;
  submit the contact form with email sending replaced by a test double
- **Each milestone:** typecheck, lint, tests and production build pass

## Build order

1. Move to TanStack Start and deploy the existing pages to `patrikiden.se`
2. Database, sign-in and `requireAdmin`, proven on the deployed Worker
3. Projects, in the dashboard and in public
4. Blog, editor and image uploads
5. Landing page, bio and contact form
6. Metadata, sitemap, RSS, accessibility and responsive checks

Each step gets its own implementation plan and leaves the site working.

## Left to the builder

Visual design within the existing theme, component boundaries, exact page sizes, cache durations
and rate-limit values.

## Sources

- [TanStack Start on Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/)
- [Neon connection methods](https://neon.com/docs/connect/choose-connection)
- [Neon Auth JWT guide](https://neon.com/docs/auth/guides/plugins/jwt)
- [Neon server-side rendering and TanStack Start sessions](https://neon.com/docs/realtime/guides/ssr)
- [Neon Data API advisors on user-editable roles](https://neon.com/docs/data-api/database-advisor)
- [TanStack Markdown](https://tanstack.com/markdown/latest/docs/overview)
- [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare Images pricing](https://developers.cloudflare.com/images/pricing/)
