# CLAUDE.md

Guidance for Claude Code when working in this repository. See also AGENTS.md (written by `next dev`).

## Project

**Reform in Focus** (blog.ryanlongo.net) is Ryan Longo's blog on Michigan K-12 education reform: plain-language analysis that connects policy initiatives and where they're heading, for parents, school boards, administrators and teachers.

Stack: Next.js 16 (Pages Router, not App Router), React 19, TypeScript, Supabase (Postgres, Auth, Storage), Tiptap editor in the admin, Interweave for rendering article HTML, Jest, hosted on Vercel.

Ryan commits and pushes himself. Don't run `git commit` or `git push`.

## Commands

```bash
npm run dev     # dev server (Turbopack is the default in Next 16)
npm run build   # production build
npm run lint    # eslint . (flat config in eslint.config.mjs; `next lint` no longer exists)
npm test        # jest
npx tsc --noEmit
```

## Layout

- `pages/` routes. Public: `/`, `/articles` (Posts, newest first), `/articles/[slug]`, `/article/[id]` (by `easyid`), `/topics`, `/tags/[slug]`, `/authors/[slug]`, `/research`, `/understanding-reform`, `/search`, `/subscribe`, `/contact`, `/privacy`, `/terms`. Admin: `/admin/*`.
- The navbar shows only Posts, Subscribe and Search (`NAV_LINKS` in `components/navbar.tsx`). Topics, Understanding Reform and Research still exist but are hidden from the nav for now.
- `pages/api/` JSON routes. Responses use `{ message, data }` or `{ error, details }`. `cron/keep-alive.ts` is called daily by Vercel Cron (`vercel.json`).
- `components/` shared UI; `components/admin/` editor, image uploader, author picker, admin layout.
- `lib/supabase.ts` exports the browser/public client `supabase` and `getAdminClient()` (service role, server only). `lib/auth.ts` has sign-in helpers and `checkIsAdmin()`. `lib/withAuth.tsx` guards admin pages client-side.
- `types/database.ts` mirrors the database schema; keep it in step with `supabase/setup.sql`.
- Styles: global CSS in `styles/` (imported in `_app.tsx`) and CSS Modules for newer pages (e.g. `styles/Posts.module.css`). Many older pages use inline styles.

## Database and security

The whole schema lives in `supabase/setup.sql` (tables, indexes, triggers, RLS, storage buckets, seed clusters/tags/author). Run it once on a fresh project; it's safe to re-run.

- Row level security is on for every table. Security depends on it because admin pages write straight from the browser with the public client.
- Anyone can read published articles, tags, clusters and authors. Drafts are visible only to admins.
- `subscribers` and `contact_submissions` are admin-only. `/api/subscribe` and `/api/contact` write them with `getAdminClient()`.
- Admins are the emails in the `admin_emails` table. `is_admin(user_id uuid default auth.uid())` checks it; the app calls `rpc('is_admin', { user_id })`.
- Storage buckets `article-images` and `og-images` are public to view; only admins can upload, list or delete.
- Never use `getAdminClient()` in code that runs in the browser.

Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`.

Backups: `.github/workflows/db-backup.yml` dumps the database weekly and uploads it gpg-encrypted (the repo is public).

## Conventions

- Article content is stored as HTML (from Tiptap) and rendered with Interweave via `ArticleBody` in `components/article.tsx`, which also adds heading anchors.
- Article pages load data in `getServerSideProps` for SEO; use `components/SEOHead.tsx` for meta tags.
- Design: Georgia body text, 'Franklin Gothic Medium' headlines, colors from CSS variables in `styles/globals.css` (`--primary-blue`, `--neutral-*`, `--accent-*`). Serious, newspaper-like, generous whitespace, mobile-first. This blog intentionally doesn't share a look with ryanlongo.net.

## Not built yet

Ideas Ryan has planned: Mermaid diagrams in articles, an audio player for articles, reader bookmarks, and highlights/categories on the home page.
