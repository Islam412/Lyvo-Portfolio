<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Lyvo Portfolio — Agent Guide

## Project overview

- Portfolio website + full admin dashboard for **Lyvo Shop**.
- Stack: **Next.js 16.5.1 (App Router, Turbopack)**, TypeScript, **Tailwind CSS v4**, **next-intl** (`ar` default / `en`, RTL + LTR), `next-themes`, Framer Motion, lucide-react, **Prisma + SQLite** (`prisma/dev.db`), JWT auth with `jose` + `bcryptjs`.
- Repo: https://github.com/Islam412/Lyvo-Portfolio (branch `main`).
- User communicates in **Egyptian Arabic** — reply in Arabic.

## Running the project (cross-platform)

- **Windows CMD:** `start.bat`
- **Windows PowerShell:** `.\start.bat` (PowerShell does not run commands from the current folder without `.\`)
- **Linux / macOS / Android (Termux):** `sh start.sh` (or `./start.sh`)
- **Any OS with Node 20+:** `node start.mjs` or `npm run launch`
- All launchers call the same `start.mjs`, which:
  1. Runs `npm install` only if `node_modules` is missing.
  2. Runs `prisma migrate deploy` and `prisma generate`.
  3. Runs `next build`.
  4. Starts `next start` on port `3000` (override with `PORT=...` or `node start.mjs 4000`).
  5. Opens the portfolio and admin panel in the browser (skip with `LYVO_NO_BROWSER=1`; skip rebuild with `LYVO_SKIP_BUILD=1`).
- URLs: portfolio `http://localhost:3000/ar`, admin `http://localhost:3000/ar/admin`.
- **Default superadmin login:** username `super`, password `super`, email `super@gmail.com` (role `SUPER_ADMIN`).
- If `prisma generate` fails with `EPERM` on Windows (engine DLL locked), stop any running Next server / port 3000 process first. `start.mjs` warns and continues with the existing generated client.
- Do not run `next build` or `prisma generate` while another production server is serving the same `.next` / Prisma client if avoidable.

## Architecture

### Public site (`src/app/[locale]/...`)
- Pages: home, about, services, team, team/[slug], sellers, careers, contact. Root `/` redirects to `/ar`.
- UI text comes from `messages/ar.json` + `messages/en.json` with DB overrides (`ContentOverride`, merged in `src/lib/content.ts` and `src/app/[locale]/layout.tsx`). When adding UI strings, add keys to **both** locale files.
- Dynamic content models:
  - `SectionItem` (`src/lib/sections.ts`): kinds `services`, `about`, `stats`, `seller_benefits`, `jobs`. Rendered on home/about/services/sellers/careers. Icons resolved via `src/lib/icon-map.tsx`.
  - `TeamMember` (`src/lib/team.ts`): home + team pages.
  - `SiteConfig` stored in `WebsiteSetting` key `site_config` (`src/lib/site-config-shared.ts`, defaults + normalize), exposed client-side via `SiteConfigContext` / `useSiteConfig`. Includes brand, logo, contact, map, socials, app links, announcement, and footer copyright/developer credits.
- Contact form posts to `POST /api/contact` (public), which saves `ContactMessage`.

### Admin dashboard (`/ar/admin` or `/en/admin`, `src/app/[locale]/admin/(protected)/...`)
- Pages: dashboard, sections, content, team, messages, theme, site, users, roles, settings, activity-logs, unauthorized, login.
- APIs live in `src/app/api/admin/*` and public endpoints in `src/app/api/contact`, `src/app/api/auth/*`.
- Auth: JWT `lyvo_session` HttpOnly cookie + server-side `Session` row validation/revocation. Admin page guards use `requirePermission`; APIs use `requireApiPermission` from `src/lib/api-auth.ts`.
- Permissions (15 total): `users:read/create/update/delete`, `roles:read/write`, `settings:read/write`, `theme:read/write`, `activity-logs:read`, `content:read/write`, `team:read/write`.
  - `SUPER_ADMIN` has all 15. `EDITOR` can read/write content + team (and read users/theme) but cannot create users or change theme/settings. `USER` has no admin access.
- Activity logging helper: `logActivity({ userId, action, entity, entityId, details, ipAddress })` from `src/lib/activity.ts`; request IP via `getRequestIp(req)`.
- Server actions/API mutations call `revalidatePath('/', 'layout')` so public pages update immediately.

### Image uploads
- Reusable admin component: `src/components/admin/image-input.tsx` — lets the user either click the preview / **«رفع من الجهاز»** to pick a file from the device or paste an image URL. Used for logo (`site-form.tsx`) and team member photo (`team-manager.tsx`).
- `POST /api/admin/upload` (auth + one of `content:write`, `team:write`, `settings:write`, `theme:write`): multipart `file` + optional `folder` (`general` | `site` | `team`), max 5MB, allowed PNG/JPG/WEBP/GIF/AVIF, validates magic bytes, writes to `public/uploads/<folder>/<timestamp>-<rand>.<ext>`, returns `{ url: '/uploads/...' }`.
- Uploaded files are served at runtime by `src/app/uploads/[...path]/route.ts` (Next production only serves `public` files that existed at build time).
- `public/uploads/` is gitignored. Clean up test uploads after testing.

### Theme & dark mode
- `src/lib/theme.ts` `buildThemeCss()` injects CSS in `src/app/[locale]/layout.tsx` via `<style id="lyvo-theme">`. Light palette variables are scoped under `html:not(.dark)` and shared vars under `html:root`, with `html.dark` overriding only primary/ring — this keeps dark mode variables from `globals.css` intact. Do not change light vars to `:root` or dark mode breaks.
- `ThemeProvider` is `next-themes` (`attribute="class"`, `defaultTheme="system"`); do not add a manual localStorage class script in layout. `ThemeToggle` uses `resolvedTheme`.

### Sidebar / RTL
- Admin sidebar (`src/components/admin/admin-shell.tsx`) uses `admin-sidebar` class + `data-open` attribute. Mobile-only hiding and RTL direction are handled by explicit CSS rules in `src/app/globals.css` (`@media (max-width:1023px)` `.admin-sidebar[data-open="false"]` and `html[dir="rtl"]`), not Tailwind transform variants.

### Database & migrations
- Schema: `prisma/schema.prisma`. Migrations in `prisma/migrations`:
  - `20261230140000_portfolio_items` seeds default `SectionItem` rows directly in SQL (start.bat / start.mjs only run `migrate deploy`, not the seed script).
- `prisma/dev.db` is tracked in git. Tests that mutate the DB should be cleaned up; restore the clean DB with `git checkout -- prisma/dev.db` after stopping the server (check no user data was added first).
- Non-interactive `prisma migrate dev` may fail here; for schema changes create a migration folder + SQL manually, then run `npx prisma migrate deploy` and `npx prisma generate`.

### Footer credits
- Defaults in `site-config-shared.ts`: copyright `جميع الحقوق محفوظة @ليفو`, developers title `تم التطوير بواسطة`, developer 1 `مهندس اسلام حمدى` → `https://islam-portfolio-phi.vercel.app/`, developer 2 `مهندس احمد السيد` → `https://github.com/AhmedElsayed271`. Editable from admin → Site Details → Footer credits group.

## Coding conventions / gotchas
- Use `@/` path alias. Admin UI helper classes are in `src/components/admin/ui.ts`; use plain `<img>` (with eslint disable comment) for user-configurable image URLs/logos (external domains and runtime uploads work without `next/image` config).
- lucide-react here may not export some icons (e.g. `Linkedin`); footer uses inline SVGs.
- Avoid Tailwind variant ordering between `rtl:` and `lg:` for critical show/hide layout; use explicit CSS in `globals.css`.
- Keep `.env` out of git (`ignored`). Do not print or commit the GitHub token embedded in the git remote.
- If a running server locks the Prisma Windows DLL or `.next`, test on a separate port and/or stop it first; use `LYVO_NO_BROWSER=1` and `LYVO_SKIP_BUILD=1` for quick test servers.
- Test scripts from previous sessions live outside the repo in `C:\Users\sh\AppData\Local\Temp\opencode\smoke_*.mjs` (not tracked). After testing: delete test uploaded files, remove `public/uploads` test artifacts, restore `prisma/dev.db` from git, stop test servers.

## Git workflow
- Before finishing a task: run `npm run build` (or a full `node start.mjs` test), verify affected pages/APIs against a running production server, clean test data, then commit and `git push origin main` when the user asks to push/update GitHub.
- Check `git status` for unintended changes (especially `prisma/dev.db`, `public/uploads`, `.env`).
