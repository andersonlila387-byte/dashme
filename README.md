# Dashme (working name)

No accounts: picking a username makes the page, and a secret key in the browser's cookies opens it. An optional email lets people open it elsewhere.

Personal pages, anonymous or signed greetings, and a wrapped inbox. This is Phase 1 of [the plan](docs/PLAN.md).
Next.js and TypeScript on Vercel, with Postgres. The plan's PHP/MySQL suggestion was dropped so everything can run on Vercel.

## Run it locally

```
npm install
npm run dev
```

Open http://localhost:3000. No database or email setup is needed: data goes to an embedded Postgres in `.data/`, and emails (with codes) print in the terminal.

`npm test` runs the server tests, `npm run typecheck` checks types.

## Deploy to Vercel

1. Import the repository in Vercel.
2. Add a Postgres database from the Vercel Marketplace (Neon, for example). It must provide `DATABASE_URL`. Give preview deployments their own database branch, because each deploy applies pending migrations.
3. Set the variables in `.env.example`: `APP_SECRET`, `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_EMAILS`, `SUPPORT_EMAIL`.
4. Deploy. `vercel-build` applies migrations, then builds.

After changing `src/db/schema.ts`, run `npm run db:generate` and commit the new file in `drizzle/`.

## Where things are

- `src/lib/brand.ts`: name, occasions, card colours. Rename the product here.
- `src/server/`: all rules (accounts, greetings, limits, moderation). Tests cover this layer.
- `src/app/actions.ts`: what the forms call.
- `/admin`: overview with charts, `/admin/gifts`, `/admin/people` and `/admin/reports`, for the emails listed in `ADMIN_EMAILS`. They sign in at `/admin/signin` with an emailed code, separately from members. Every page checks this itself.
- Icons and share pictures: `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `opengraph-image.png` and `public/icon-*.png`. They show the working name and logo, so replace them together with `src/lib/brand.ts` and the logo in `src/components/shell.tsx`.
- Search engines: `robots.ts` and `sitemap.ts` list public pages only. People's own links are never indexed. Set `APP_URL` to the real domain before building, because links and share pictures use it.
