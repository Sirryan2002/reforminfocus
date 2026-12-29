# Reform in Focus

Source for [blog.ryanlongo.net](https://blog.ryanlongo.net), a blog about K-12 education reform in Michigan.

Built with Next.js (Pages Router), TypeScript and Supabase, hosted on Vercel.

## Running it locally

1. `npm install`
2. Create `.env.local` with the variables listed in `.env.production.example`.
3. `npm run dev` and open http://localhost:3000

`npm run lint`, `npm test` and `npx tsc --noEmit` should all pass before deploying.

## Setting up the database

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/setup.sql`](supabase/setup.sql). It creates the tables, security rules and image buckets, and seeds the topic clusters and tags.
3. If you sign in to `/admin` with an email other than the one seeded at the bottom of that file, add it:
   `insert into admin_emails (email) values ('you@example.com');`
4. For Google sign-in, enable the Google provider under Authentication > Sign In / Providers and add `https://<your-domain>/admin/auth/callback` to the redirect URLs.

## Keeping it running

- **Keep-alive:** Vercel Cron calls `/api/cron/keep-alive` once a day (see `vercel.json`) so a free Supabase project doesn't pause from inactivity. Set `CRON_SECRET` in Vercel.
- **Backups:** `.github/workflows/db-backup.yml` dumps the database every Monday and stores it, encrypted, as a workflow artifact for 90 days. It needs the `SUPABASE_DB_URL` and `BACKUP_PASSPHRASE` repository secrets; restore steps are in the file. Uploaded images aren't included.

## License

The code is under the [MIT License](LICENSE). Articles and original charts on the blog are licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); see [/license](https://blog.ryanlongo.net/license).
