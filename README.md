# Wishing Tree 🎄

A minimal, warm take on the "decorate my tree" idea: plant a Christmas tree,
share one link, and let friends and family hang ornaments with wishes that stay
**sealed until Christmas morning**.

Built with Next.js 16 (App Router), Auth.js v5, and Neon Postgres (or a local
JSON file while developing).

---

## What's inside

- **Landing page** with the tree illustration, how-it-works, and calls to action
- **Google sign-in** (optional) plus a frictionless **guest sign-in** so the app
  runs out of the box
- **Dashboard** — plant a tree, see the trees you've planted, copy links
- **Tree page** — click the tree to open a wish modal (no account needed),
  read wishes from ornaments after the reveal, and copy the share link
- **One Christmas light** — each tree can hold a single glowing Christmas-light
  ornament; once someone chooses it, it shows as taken for everyone else
- **Sealing** — wishes are hidden until **December 25 (UTC)** of the tree's year
- **Accessibility** — labelled fields, keyboard-focusable ornaments, visible
  focus rings, reduced-motion support, and high-contrast text
- **Two storage backends** behind one interface:
  - `src/lib/store/file-store.ts` — zero-setup JSON file, used locally
  - `src/lib/store/neon-store.ts` — Postgres via the Neon serverless driver

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. `.env.local` already contains a generated
`AUTH_SECRET`, and guest sign-in works immediately — no external services
required.

```bash
npm run build   # production build
npm run start   # serve the production build
npm run typecheck
```

## Google sign-in

The Google button appears automatically once credentials are configured.

1. Go to <https://console.cloud.google.com/apis/credentials> → **Create
   credentials** → **OAuth client ID** → **Web application**.
2. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-domain.vercel.app/api/auth/callback/google`
3. Put the client ID and secret in `.env.local`:

```bash
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
```

4. Restart `npm run dev`.

Until then, visitors can continue with a guest name. (Guest identity is derived
from the name, so it is a lightweight demo fallback for the owner account — not
a security boundary. Friends never need an account to hang a wish.)

## Database (Neon, recommended for production)

The local JSON file is convenient for development, but serverless hosts have an
ephemeral filesystem — use Neon for a real deployment.

1. Create a free project at <https://neon.com>.
2. Open the **SQL Editor**, paste `db/schema.sql`, and run it. Re-running the
   file is safe; it also adds the unique index that enforces one Christmas light
   per tree.
3. In the project dashboard, copy the **pooled** connection string (the one
   containing `-pooler`).
4. Add it to `.env.local` (and later to Vercel):

```bash
DATABASE_URL=postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
```

When `DATABASE_URL` exists, the app uses Neon automatically; otherwise it keeps
using the local JSON file. The app only connects from the server, so the
database is never exposed to the browser.

## Deploy to Vercel (free tier)

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project**, import the repo (Next.js is detected).
3. Add environment variables:
   - `AUTH_SECRET` (generate with
     `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`)
   - `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` (optional but recommended)
   - `DATABASE_URL` (the pooled Neon connection string)
4. Deploy, then add the production callback URL to your Google OAuth client.
5. Optionally set `AUTH_URL=https://your-domain.com` (Auth.js usually infers it
   on Vercel).

Free-tier notes: Vercel's Hobby plan and Neon's free plan are both fine for a
personal holiday project with modest traffic. Neon gives each project 1 GB of
storage and 100 compute-hours per month, which is far more than text wishes
need. If a tree goes viral, either service can be upgraded without code changes.

## Testing the opened state

Wishes are sealed until December 25 UTC. To preview the open tree now, add this
to `.env.local` and restart:

```bash
FORCE_UNSEAL=1
```

**Do not set this in production** unless you really want every tree open early.

## Project tour

```
src/
  app/
    page.tsx                 landing
    login/page.tsx           Google / guest sign-in
    dashboard/               plant + list your trees (server action)
    tree/[slug]/page.tsx     the tree, wishes, share link
    api/auth/[...nextauth]/  Auth.js route handler
    api/trees/[slug]/ornaments/  add-a-wish endpoint
    globals.css              all styling
  auth.ts                    Auth.js configuration
  components/                tree art, scene, forms, icons
  lib/
    store/                   storage interface + file/Neon backends
    seal.ts                  Christmas-morning logic
    ornament-layout.ts       deterministic ornament positions
db/schema.sql
```

## Decisions worth knowing

- **Friends don't need accounts.** The tree link is the invitation; an account
  is only needed to plant a tree. This keeps the experience warm and simple.
- **Wishes reveal together.** The ornament contents are never sent to the client
  before the reveal date — only the sealed ornament markers are.
- **Titles and messages are capped** (60 / 40 / 500 characters) and a honeypot
  field plus a per-tree ornament limit help with casual spam.
- **Ornaments are placed deterministically** from their ID, so the tree looks
  the same on the server, the client, and after every refresh.

Easy next steps: email reminders before Christmas, ornament colours/themes,
image messages, tree deletion, and a proper rate limiter (e.g. Upstash) if the
site is public and busy.

---

Built and developed by **Harvy Jay S.W (Eugene)**.
