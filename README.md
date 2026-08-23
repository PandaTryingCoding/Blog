# Satyam Blog + CMS

Public writing at `/` and an auth-gated CMS at `/admin`. Published posts are also available as a versioned JSON API for the portfolio site.

See [BLOG-CMS-BLUEPRINT.md](./BLOG-CMS-BLUEPRINT.md) for product intent and [AGENTS.md](./AGENTS.md) for agent notes.

## Setup

1. Copy env and fill in Clerk + Supabase values:

```bash
copy .env.example .env.local
```

Next.js and the `db:*` npm scripts read `.env.local`.

2. In Clerk: allow `http://localhost:3000`, prefer invite-only sign-up, then copy your **User ID** into `SEED_AUTHOR_ID`.

3. In Supabase → Project Settings → Database, set:

- `DATABASE_URL` — transaction pooler (port `6543`) with `?pgbouncer=true`
- `DIRECT_URL` — direct connection (port `5432`)

4. Install, migrate, seed:

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

`db:migrate` applies the committed Prisma migration (`prisma migrate deploy`). Use `npm run db:migrate:dev` only when you change the schema later.

5. Open [http://localhost:3000](http://localhost:3000) and sign in at `/admin`.

## Public API

- `GET /api/v1/posts`
- `GET /api/v1/posts/:slug`
- `GET /api/v1/tags`
