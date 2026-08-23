# Blog CMS + Public Blog Site — Project Blueprint

> Feed this document into a **new Cursor project** as the source of truth.
> Goal: build a standalone CMS / blog product that the **Portfolio** site consumes over HTTP,
> while also serving as a full public blog for readers.

---

## 1. Product intent

Build **two products that share one content backend**:

| App | Role | Repo |
|---|---|---|
| **Blog CMS / Blog Site** (this project) | Author posts in an admin UI; publish a public blog at its own domain | New repo (e.g. `satyam-blog` or `portfolio-cms`) |
| **Portfolio** (existing) | Shows a curated “Latest Writing” strip + optional `/blog` mirror | `Portfolio` |

They are **not** a classic micro-frontend embed (no iframe / Module Federation required).
They are **separate frontends + one content API** — the portfolio treats the CMS as a remote content service.

```
┌─────────────────────┐         REST / JSON          ┌──────────────────────────┐
│  Portfolio (Next.js)│ ◄─────────────────────────── │  Blog CMS (Next.js)      │
│  satyam.dev         │   GET /api/v1/posts          │  blog.satyam.dev         │
│                     │   GET /api/v1/posts/:slug    │  + /admin (CMS)          │
└─────────────────────┘                              └──────────────────────────┘
                                                              │
                                                              ▼
                                                     Database (Postgres)
                                                     + optional Media (S3/R2)
```

---

## 2. Why this shape (not a true micro-frontend)

- Portfolio and blog can deploy, theme, and scale independently.
- Readers get a real blog URL (SEO, share cards, RSS).
- Portfolio stays light: fetch published posts, render cards/links.
- No shared runtime bundling complexity.

**Optional later:** Module Federation / iframe for an “admin preview” inside portfolio — **out of scope for v1**.

---

## 3. Current portfolio contract (must stay compatible)

The portfolio today uses this shape (from `src/lib/site-data.ts`):

```ts
type BlogPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;   // human-readable for now, e.g. "Aug 2026"
  tags: string[];
  readTime: string;      // e.g. "5 min read"
  content: string[];     // array of paragraphs (temporary)
};
```

Feature flag on portfolio:

```env
NEXT_PUBLIC_BLOG_ENABLED=false
```

When the CMS ships, portfolio should:

1. Set `NEXT_PUBLIC_BLOG_ENABLED=true`
2. Add `BLOG_API_BASE_URL` + `BLOG_API_KEY` (server-only)
3. Replace static `blogPosts` with fetch from CMS API
4. Keep “Coming Soon” as fallback if API is down or flag is false

**API response mapping:** CMS may store richer fields; the public API should expose a **portfolio-compatible DTO** plus an extended DTO for the full blog site.

---

## 4. Recommended stack (CMS / Blog project)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15/16 App Router + TypeScript** | Matches portfolio skills; API + admin + public site in one deployable |
| DB | **Postgres** (Neon / Supabase / Railway) | Reliable for posts, drafts, tags |
| ORM | **Prisma** or **Drizzle** | Typed schema, migrations |
| Auth (admin) | **Clerk** or **Auth.js** (single-user / invite-only) | Protect `/admin` only |
| Editor | **Tiptap** or **MDX editor** | Rich text / markdown for authors |
| Media | **Cloudflare R2** or **S3** (optional v1.1) | Cover images, OG images |
| Hosting | **Vercel** | Same as portfolio |
| Cache | Next `fetch` revalidate + optional webhook revalidation | Fast portfolio reads |

Avoid: WordPress, headless Sanity/Contentful as first choice if the goal is owning the product and learning the stack end-to-end. Those are fine as alternatives if you want zero CMS UI work.

---

## 5. Apps inside this one repo (monolith, two surfaces)

### A. Public blog (`blog.example.com`)

Pages:

- `/` — post list (search, tag filter)
- `/posts/[slug]` — full article
- `/tags/[tag]` — filtered list
- `/rss.xml` — RSS feed
- `/sitemap.xml`, `/robots.txt`

Features:

- SEO metadata, Open Graph, Twitter cards
- Estimated read time
- Related posts
- Theme (can diverge from portfolio; keep brand continuity)

### B. Admin CMS (`blog.example.com/admin`)

Auth-gated.

- Dashboard: drafts / published counts
- Post list: filter by status
- Create / edit post
- Publish / unpublish / schedule (schedule can be v1.1)
- Tag management
- Preview draft (private URL or `?preview=token`)
- Media upload (v1.1)

### C. Public Content API (`blog.example.com/api/v1/...`)

Used by portfolio (and optionally by other clients).

Must be:

- Versioned (`/api/v1`)
- Read-mostly for public
- Key-protected for anything beyond published reads (optional: published reads can be fully public)

---

## 6. Data model

### `Post`

| Field | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key |
| `slug` | string unique | URL segment |
| `title` | string | |
| `description` | string | SEO + card summary |
| `content` | text / JSON | Prefer Markdown or Tiptap JSON; migrate away from `string[]` |
| `status` | enum | `draft` \| `published` \| `archived` |
| `publishedAt` | datetime nullable | null until published |
| `updatedAt` | datetime | |
| `createdAt` | datetime | |
| `coverImageUrl` | string nullable | |
| `tags` | relation / string[] | |
| `readingMinutes` | int | computed on save |
| `featured` | boolean | for portfolio “Latest Writing” curation |

### `Tag`

| Field | Type |
|---|---|
| `id` | uuid |
| `name` | string |
| `slug` | string unique |

### `AdminUser` (if not using Clerk)

Minimal — or skip and use Clerk entirely.

---

## 7. API contract (v1)

Base: `https://blog.example.com/api/v1`

### Public (portfolio + blog)

#### `GET /posts`

Query:

- `status=published` (default for public)
- `limit` (default 10, max 50)
- `offset` or `cursor`
- `tag` optional
- `featured=true` optional (portfolio home)

Response:

```json
{
  "data": [
    {
      "slug": "designing-reusable-react-components",
      "title": "Designing Reusable React Components for Product Teams",
      "description": "A practical framework...",
      "publishedAt": "2026-08-01T00:00:00.000Z",
      "publishedAtLabel": "Aug 2026",
      "tags": ["React", "Components", "Architecture"],
      "readTime": "5 min read",
      "coverImageUrl": null,
      "featured": true,
      "url": "https://blog.example.com/posts/designing-reusable-react-components"
    }
  ],
  "meta": { "total": 12, "limit": 10, "offset": 0 }
}
```

#### `GET /posts/:slug`

Returns list fields + `content`:

```json
{
  "data": {
    "slug": "...",
    "title": "...",
    "description": "...",
    "publishedAt": "...",
    "publishedAtLabel": "Aug 2026",
    "tags": [],
    "readTime": "5 min read",
    "coverImageUrl": null,
    "contentHtml": "<p>...</p>",
    "contentMarkdown": "...",
    "contentParagraphs": ["...", "..."],
    "url": "https://blog.example.com/posts/..."
  }
}
```

Provide **`contentParagraphs`** during migration so the portfolio can keep its current renderer without a big rewrite. Prefer `contentHtml` / markdown long-term.

#### `GET /tags`

List tags with post counts.

### Admin (auth required)

- `POST /admin/posts`
- `PATCH /admin/posts/:id`
- `DELETE /admin/posts/:id` (soft-delete preferred)
- `POST /admin/media` (v1.1)

### Security

- Public GET published posts: open or rate-limited
- Admin routes: session auth
- Optional: `Authorization: Bearer <PORTFOLIO_API_KEY>` for portfolio server fetches if you want to hide draft leakage and add analytics later
- CORS: allow portfolio origin only if calling from browser; **prefer portfolio server-side fetch** (no CORS needed)

### Caching / revalidation

- Portfolio: `fetch(url, { next: { revalidate: 60 } })` or on-demand
- CMS publish action: webhook → portfolio `/api/revalidate` with secret
- Blog site: ISR / `revalidateTag('posts')` on publish

---

## 8. Portfolio integration plan (existing repo)

Do this **after** CMS API is live.

1. Add env:

```env
NEXT_PUBLIC_BLOG_ENABLED=true
BLOG_API_BASE_URL=https://blog.example.com/api/v1
BLOG_API_KEY=...                 # optional
NEXT_PUBLIC_BLOG_SITE_URL=https://blog.example.com
```

2. Add `src/lib/blog-api.ts`:

- `getPosts({ limit, featured })`
- `getPost(slug)`
- Map API → local `BlogPost` type
- Fail soft → empty list / Coming Soon

3. Update:

- Home “Latest Writing” → `getPosts({ featured: true, limit: 3 })`
- `/blog` → either:
  - **Mirror mode:** list + detail still on portfolio (uses API), or
  - **Redirect mode:** cards link out to `NEXT_PUBLIC_BLOG_SITE_URL/posts/:slug` (recommended for SEO concentration)

**Recommendation:** Portfolio home shows 3 featured cards linking **out** to the blog domain. Portfolio `/blog` can redirect to the blog site or stay as a thin mirror.

4. Keep `NEXT_PUBLIC_BLOG_ENABLED` until CMS is production-ready.

---

## 9. Auth & ownership model

- Single author (you) for v1
- Admin: email allowlist / one Clerk user
- No public comments in v1 (add later if needed)
- Drafts never appear on public API or public blog routes

---

## 10. Content workflow

1. Create draft in `/admin`
2. Write in editor (Markdown or rich text)
3. Preview
4. Publish → sets `publishedAt`, `status=published`
5. Webhook revalidates portfolio + blog caches
6. Post appears on blog site + portfolio featured strip

Seed migration: import the 3 existing posts from portfolio `blogPosts` as first published entries.

---

## 11. Phased delivery

### Phase 0 — Scaffold (1 session)

- Next.js app, Postgres, Prisma/Drizzle schema
- Env examples, deploy empty app

### Phase 1 — Admin CRUD + public read API

- Auth-gated admin
- Create/edit/publish posts
- `GET /api/v1/posts` + `GET /api/v1/posts/:slug`
- Seed from current portfolio posts

### Phase 2 — Public blog site

- List + detail pages, SEO, RSS
- Tags, read time, OG images

### Phase 3 — Portfolio wiring

- Portfolio fetches API
- Enable `NEXT_PUBLIC_BLOG_ENABLED`
- Featured posts on home
- Webhook revalidation

### Phase 4 — Polish

- Cover images / R2
- Draft preview links
- Search
- Analytics
- Schedule publish

---

## 12. Suggested repo structure

```
satyam-blog/
  src/app/
    (public)/
      page.tsx
      posts/[slug]/page.tsx
      tags/[tag]/page.tsx
      rss.xml/route.ts
    admin/
      layout.tsx          # auth gate
      page.tsx
      posts/page.tsx
      posts/new/page.tsx
      posts/[id]/edit/page.tsx
    api/v1/
      posts/route.ts
      posts/[slug]/route.ts
      tags/route.ts
    api/admin/...
    api/revalidate/route.ts   # if blog self-revalidates
  src/components/
  src/lib/
    db.ts
    posts.ts
    auth.ts
    dto.ts                 # portfolio-compatible mappers
  prisma/schema.prisma     # or drizzle/
  .env.example
  AGENTS.md                # keep this blueprint linked/summarized
  README.md
```

---

## 13. Non-goals (v1)

- Multi-author collaboration
- Comments / newsletter (can add later)
- Embedding CMS UI inside portfolio via Module Federation
- Real-time collaborative editing
- Multilingual posts

---

## 14. Acceptance criteria

CMS / Blog project is done when:

1. You can log into `/admin`, write a post, publish it
2. Public blog shows the post at `/posts/[slug]` with correct SEO tags
3. `GET /api/v1/posts` returns published posts in the portfolio-compatible DTO
4. Portfolio (with flag on) can render Latest Writing from the API without hardcoding
5. Drafts are never public
6. Deployed on its own domain, separate from the portfolio deploy

---

## 15. Prompt to start the new project

Paste this into the new repo’s first agent chat:

```
Build a Next.js (App Router) + TypeScript blog CMS using the blueprint in AGENTS.md / BLOG-CMS-BLUEPRINT.md.

Priorities for this session:
1. Scaffold the app with Postgres + Prisma (or Drizzle)
2. Implement Post + Tag schema and migrations
3. Auth-gate /admin (Clerk or Auth.js, single user)
4. Admin CRUD for drafts/published posts with a Markdown or Tiptap editor
5. Public API: GET /api/v1/posts and GET /api/v1/posts/:slug matching the portfolio DTO
6. Seed three starter posts from the blueprint’s sample content
7. Basic public blog list + post page

Do not integrate the portfolio repo yet — only produce a stable API contract and public blog UI.
Follow Phase 0–2 of the blueprint. Prefer simple, production-ready patterns over abstractions.
```

---

## 16. Sample seed content (from portfolio)

Use these as initial published posts so the portfolio can switch without empty state:

1. `designing-reusable-react-components`
2. `thinking-about-frontend-architecture`
3. `building-for-performance-and-ux`

(See portfolio `src/lib/site-data.ts` → `blogPosts` for full copy.)

---

## 17. Naming / domains (suggested)

| Service | Example |
|---|---|
| Portfolio | `https://satyam.dev` |
| Blog + CMS | `https://blog.satyam.dev` |
| Admin | `https://blog.satyam.dev/admin` |
| API | `https://blog.satyam.dev/api/v1` |

---

## 18. Decision summary

| Question | Decision |
|---|---|
| One repo or two? | **Two apps** (portfolio + blog/cms) |
| Micro-frontend? | **No** — API composition, not runtime MF |
| Where do readers read? | **Blog domain** (portfolio links out / optional thin mirror) |
| Where do you write? | **Blog `/admin`** |
| How does portfolio get posts? | **Server-side fetch** of published API |
| Content format long-term? | **Markdown or rich JSON**, with `contentParagraphs` bridge for portfolio |

This is enough for a new agent/project to implement without guessing intent.
