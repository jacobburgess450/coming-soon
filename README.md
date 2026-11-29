# Jacob Burgess — The Listening Room

A personal portfolio built around an interactive music listening room. The full
product spec is in [`SPEC.md`](./SPEC.md).

**Current state: Phase 1 (foundation).** The database, content, navigation and
the About, Projects, Experience and Contact pages are in place. The interactive
room (Phase 2), the vinyl experience (Phase 3) and the admin dashboard
(Phase 4) are still to come. The homepage is a simple interim page until then.

## Contents

- [Stack](#stack)
- [How the project is organised](#how-the-project-is-organised)
- [Setting up the services](#setting-up-the-services)
- [Preview databases](#preview-databases)
- [Editing content before the dashboard exists](#editing-content-before-the-dashboard-exists)
- [Uploading files before the dashboard exists](#uploading-files-before-the-dashboard-exists)
- [Running the site locally](#running-the-site-locally)
- [Database changes, migrations and the seed](#database-changes-migrations-and-the-seed)
- [Changing the look](#changing-the-look)
- [Room artwork and interactive objects](#room-artwork-and-interactive-objects)
- [Deploying](#deploying)
- [Maintenance notes](#maintenance-notes)

## Stack

| Piece | Used for |
|---|---|
| Next.js 16 (App Router, TypeScript) | The website |
| Tailwind CSS 4 | Styling |
| Motion for React | Animations |
| Neon Postgres + Drizzle ORM | All content (database, migrations, seed) |
| Vercel Blob | Uploaded files (covers, photos, posters, résumé) |
| Vercel | Hosting and deployments |
| Vercel Analytics | Visitor analytics |
| Auth.js | Admin sign-in (Phase 4) |

## How the project is organised

The site is split into layers so the room's look can change without touching
navigation, content or the admin tools (SPEC.md Section 13).

```
src/
  app/                    Pages and routes
    page.tsx              Homepage (interim; becomes the room in Phase 2)
    about/                About
    projects/             Project list and /projects/<slug> case studies
    experience/           Experience, education, skills
    contact/              Contact
    resume/               /resume → opens the uploaded résumé PDF
    featured/             /featured → opens the featured project (record player)
    not-found.tsx         Custom 404
    sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg
  config/                 Appearance settings — edit these by hand
    scene.ts              Room images, hotspot positions, moving parts   (environment + objects)
    theme.ts              Colours and typography roles                   (visual theme)
    fonts.ts              Font loading
    animation.ts          All durations, curves and intensities          (interaction)
  db/                     Content layer
    schema.ts             Every table, with notes on each field
    client.ts             Database connection
    queries/public.ts     The ONLY place public pages read content (filters out drafts)
    seed-content.ts       Initial content (runs once per database)
  components/
    layout/               Header, navigation, footer
    ui/                   Reusable pieces (page header, album cover, buttons…)
    sections/             Section-specific pieces
    og/                   Share-preview image layout
  lib/                    Routes, formatting and site helpers
scripts/db.ts             Migrations and seed
drizzle/                  Generated SQL migrations (committed)
docs/photoshop-asset-guide.md
```

**Rules that keep the site trustworthy**

- No personal content is written into components. Everything comes from the database.
- Public pages read content only through `src/db/queries/public.ts`, which only
  returns published projects, published experience entries and visible links.
- Empty fields are hidden rather than shown as blank headings.

## Setting up the services

All of this happens in the Vercel dashboard. You never need to copy database
passwords anywhere.

### 1. Neon Postgres (database)

1. Open the project in Vercel → **Storage** → **Create Database** → **Neon**.
2. Choose the **Free** plan and a region close to you (for example US East).
   Name it `portfolio-db`.
3. Connect it to this project with **Production**, **Preview** and
   **Development** ticked.
4. Turn on preview branching (see [Preview databases](#preview-databases)).

Connecting adds `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and related variables
to the project automatically.

### 2. Vercel Blob (file storage)

1. **Storage** → **Create** → **Blob**. Name it `portfolio-files`.
2. Connect it to this project with all three environments ticked.

This adds `BLOB_READ_WRITE_TOKEN`. Uploaded images are allowed by
`next.config.ts` (`*.public.blob.vercel-storage.com`).

### 3. Vercel Analytics

Project → **Analytics** → **Enable**. The tracking component is already in
`src/app/layout.tsx`; it only reports on deployed sites.

### Environment variables

See [`.env.example`](./.env.example) for the full list.

| Variable | Set by | Purpose |
|---|---|---|
| `DATABASE_URL` | Neon integration | Website database connection |
| `DATABASE_URL_UNPOOLED` | Neon integration | Direct connection for migrations |
| `PREVIEW_DATABASE_IS_ISOLATED` | You (Preview only) | Allows preview builds to migrate their own branch |
| `BLOB_READ_WRITE_TOKEN` | Blob integration | Uploads (Phase 4) |
| `NEXT_PUBLIC_SITE_URL` | You (optional) | Custom domain for share links and the sitemap |
| `AUTH_SECRET`, `ADMIN_EMAIL` | You (Phase 4) | Admin sign-in |

## Preview databases

Every push to a branch other than `main` creates a **preview deployment**.
Before each build, the site applies database migrations and (once) loads the
initial content. If previews shared the production database, a preview of
unfinished work could change production.

**How this is prevented**

1. **Previews get their own database branch.** A Neon branch is an instant,
   independent copy of the production database. Changes on it never touch
   production.
2. **A safety switch in code.** Preview builds write nothing to the database
   unless `PREVIEW_DATABASE_IS_ISOLATED=true` is set for the Preview
   environment. Until you set it, a preview build skips migrations and the seed
   (and will usually fail to build, which is the safe outcome).
3. **Migrations are additive.** New columns and tables are added; existing ones
   are not renamed or dropped in the same release. That keeps the live site
   working while a production deploy migrates.

**Turning on preview branches (once)**

1. In Vercel, open **Storage** → your Neon database → **Settings**.
2. Find the deployment / preview branching option and enable creating a
   database branch for **Preview** deployments. Neon then creates a fresh
   branch for each preview and points that preview's `DATABASE_URL` at it.
3. Project → **Settings** → **Environment Variables** → add
   `PREVIEW_DATABASE_IS_ISOLATED` with value `true`, ticking **Preview only**
   (not Production, not Development).
4. Redeploy the preview.

If your Neon integration doesn't offer per-preview branches, use one shared
preview branch instead: in the Neon console create a branch named `preview`
from `main`, then in Vercel's environment variables set `DATABASE_URL` and
`DATABASE_URL_UNPOOLED` for **Preview only** to that branch's connection
strings, and add `PREVIEW_DATABASE_IS_ISOLATED=true` for Preview only.

Never set `PREVIEW_DATABASE_IS_ISOLATED` while previews still point at the
production database.

## Editing content before the dashboard exists

Until the Phase 4 dashboard, edit content directly in the database. Changes
appear on the live site **within about 5 minutes**, or immediately after a
redeploy.

### Option A — Neon console (no installs; recommended)

1. Go to [console.neon.tech](https://console.neon.tech) and sign in with your
   Vercel account (or via Vercel → Storage → your database → **Open in Neon**).
2. Make sure the branch selector shows **main** (production).
3. Open **Tables**, pick a table, and edit cells directly. Click **Save**.

### Option B — Drizzle Studio (local)

With the project running locally and `.env.local` pointing at the database:

```bash
npm run db:studio
```

Then open the URL it prints.

### Where things live

| What you want to change | Table → column |
|---|---|
| Name, tagline | `profile` → `name`, `tagline` |
| Biography and About sections | `profile` → `biography`, `career_interests`, `musical_background`, `creative_pursuits`, `personal_interests` |
| Public email | `profile` → `email` |
| Featured project (record player) | `profile` → `featured_project_id` (copy the `id` of a row in `projects`) |
| Résumé PDF, performance photo | `profile` → `resume_url`, `performance_photo_url`, `performance_photo_alt` |
| Projects | `projects` (one row each) |
| Project screenshots and files | `project_assets` |
| Experience entries | `experience_entries` |
| Education and coursework | `education` |
| Skills, certifications, achievements | `skills`, `certifications`, `achievements` |
| LinkedIn, GitHub and other links | `contact_links` |
| Extra About photos | `about_photos` |
| Wall posters | `wall_posters` |

**Formatting tips**

- Long text: separate paragraphs with a blank line.
- Lists (skills, accomplishments, coursework, majors): `{"First","Second","Third"}`.
- Dates: `YYYY-MM-DD`. Only month and year are shown, so use the 1st (e.g. `2025-06-01`).
- `sort_order`: lower numbers appear first.

### Adding or editing a project

1. In `projects`, add a row. Required: `slug` (lowercase-with-hyphens, used in
   the URL), `title`. Set `status` to `completed` or `in_progress`.
2. Fill `description`, `problem`, `role`, `result`, `skills`, `technologies`.
3. To show a launch button, set `launch_url`, `launch_type` (`app`, `website`,
   `demo`, `file`, or `repository`) and optionally `launch_label`.
4. Set `is_published` to `true` when it's ready. Drafts never appear publicly.
5. Use `sort_order` to place it in the collection.

New projects appear automatically. No code changes are needed.

### Adding a GitHub link

In `contact_links`, add a row with `kind` = `github`, `label` = `GitHub`,
`url` = your profile URL. Set `is_visible` to `false` to hide any link.

## Uploading files before the dashboard exists

1. In Vercel, open **Storage** → `portfolio-files` (Blob) → **Browser** and
   upload the file (PDF, JPG, PNG, WebP or AVIF).
2. Copy the file's URL.
3. Paste it into the matching database column, for example:
   - Résumé: `profile.resume_url`
   - Performance photo: `profile.performance_photo_url` (and write a short
     description in `performance_photo_alt`)
   - Album cover: `projects.cover_image_url` (and `cover_image_alt`)

Album covers are shown exactly as uploaded, square, with nothing drawn on top.
Export them square, at least 1600 × 1600 px.

## Running the site locally

Requires Node.js 20.9 or newer.

```bash
npm install
```

```bash
cp .env.example .env.local
```

Put a database connection string in `.env.local`. Use a Neon **development
branch** rather than production (Neon console → Branches → New branch), or a
local Postgres. Then:

```bash
npm run db:migrate
```

```bash
npm run db:seed
```

```bash
npm run dev
```

Open http://localhost:3000.

Useful checks:

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm run build
```

## Database changes, migrations and the seed

- `npm run db:generate` — after editing `src/db/schema.ts`, creates a new SQL
  migration in `drizzle/`. Commit it.
- `npm run db:migrate` — applies pending migrations.
- `npm run db:seed` — loads the initial content. It records that it ran in the
  `seed_runs` table and never runs twice, so it can't re-add content you've
  deleted.
- `npm run build` runs `db:deploy` first (migrations + seed, with the preview
  safety switch), then builds the site. On Vercel this happens on every deploy.

Changing `src/db/seed-content.ts` does **not** change a database that has
already been seeded. Edit the database instead.

## Changing the look

| Change | Edit |
|---|---|
| Colours | `src/config/theme.ts` (`palette`, and `colorRoles` for how they're used) |
| Fonts | `src/config/fonts.ts` |
| Animation speed and feel | `src/config/animation.ts` |

Theme colours are available in Tailwind as `bg-walnut`, `text-timber`,
`border-rule`, and so on.

## Room artwork and interactive objects

The room is built in Phase 2 from a single image you make in Photoshop, with
invisible hotspots over each object. Everything about it is configured in
`src/config/scene.ts`:

- **Replacing the room:** export new images as described in
  [`docs/photoshop-asset-guide.md`](./docs/photoshop-asset-guide.md), put them
  in `public/scene/desktop/` and `public/scene/mobile/`, and update the `room`
  entries in `scene.ts`.
- **Repositioning an object:** change its `hotspot` (percentages of the image).
- **Adding an interactive object:** add an id to `InteractiveObjectId`, a
  definition to `objectDefinitions`, and an entry to the desktop and/or mobile
  `objects` list, pointing `destination` at a route in `src/lib/routes.ts`.
- **Changing the whole environment** (for example a recording studio instead of
  a cabin): replace the images and hotspot positions in `scene.ts`. Navigation,
  content and the dashboard are unaffected.

## Deploying

Vercel deploys automatically:

- Push to any branch → a **preview** deployment with its own URL.
- Merge into `main` → the **production** site.

Database migrations run as part of each build. If a build fails, the previous
deployment stays live.

## Maintenance notes

- **Cached content:** pages are pre-built and refresh their content every
  ~5 minutes (`content` cache profile in `next.config.ts`). The Phase 4
  dashboard will refresh pages instantly on save.
- **Unknown project URLs** show the 404 page (marked `noindex`). Because
  project pages stream, the HTTP status for a never-built project URL may be
  200 rather than 404; search engines still won't index it.
- **Next.js version notes:** this project uses Next.js 16 with Cache
  Components. Version-specific docs are bundled in `node_modules/next/dist/docs/`.
- **Admin dashboard (Phase 4):** will live at `/admin`, with sign-in limited to
  the email in `ADMIN_EMAIL`. Setup steps will be added here.
