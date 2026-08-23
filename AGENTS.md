# satyam-blog

Source of truth: [BLOG-CMS-BLUEPRINT.md](./BLOG-CMS-BLUEPRINT.md).

This repo is the **blog CMS + public blog**. The Portfolio site consumes published posts over `GET /api/v1`. Do not wire the Portfolio repo from here.

## Stack

- Next.js App Router + TypeScript + Tailwind
- Prisma + Supabase Postgres
- Clerk (v1: one allowlisted author; `Post.authorId` is stored for later multi-user)
- Markdown in admin, rendered on the public site

## Commands

```bash
npm run dev
npm run db:migrate
npm run db:seed
```

Copy `.env.example` to `.env.local` and fill Clerk + Supabase values before migrate/seed. The `db:*` scripts load `.env.local`.
