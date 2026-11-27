# Amor Fati

A React single-page app and a [Hono](https://hono.dev) API, both served by one [Bun](https://bun.com) server.

```
src/
  server/            Bun.serve entry, Hono API (/api/*), Prisma/Cloudinary/Clerk helpers
  client/            index.html, React SPA (react-router), components, pages
  generated/prisma   Prisma client (generated; run `bun run build`)
public/              Static files served at the site root
```

## Getting started

```bash
bun install
bun run build   # prisma generate
bun dev         # http://localhost:3000 with HMR
```

Production (self-hosted): `bun start` (sets `NODE_ENV=production`; Bun bundles and minifies the frontend on startup).

## Deploying to Vercel

Configured in [`vercel.json`](vercel.json):

- `bun run build` runs `prisma generate`, then [`scripts/build-client.ts`](scripts/build-client.ts) bundles the SPA (with Tailwind) into static files in `dist/`, served from Vercel's CDN. Unknown paths fall back to `index.html` for client-side routing.
- [`api/index.ts`](api/index.ts) exports the Hono app as a single Vercel Function running on Bun (`bunVersion: "1.x"`); every `/api/*` request is rewritten to it.
- Browser variables are inlined at build time. The build reads `BUN_PUBLIC_*`, falling back to the legacy `NEXT_PUBLIC_*` names; the server reads `SIGNUP_CODE`, falling back to `NEXT_PUBLIC_SIGNUP_CODE`.
- The sign-up rate limit is kept in memory, so on Vercel it's per function instance (best effort).

## Environment variables

Bun loads `.env` automatically. Only variables prefixed with `BUN_PUBLIC_` are exposed to the browser (see `bunfig.toml`).

| Variable | Where | Notes |
| --- | --- | --- |
| `DATABASE_URL` | server | Prisma Accelerate URL (`prisma+postgres://…`) |
| `CLERK_SECRET_KEY` | server | |
| `BUN_PUBLIC_CLERK_PUBLISHABLE_KEY` | client + server | was `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` |
| `CLOUDINARY_URL` *or* `CLOUDINARY_CLOUD_NAME`/`_API_KEY`/`_API_SECRET` | server | |
| `BUN_PUBLIC_CLOUDINARY_CLOUD_NAME` | client | was `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`; needed for remote ("fetch") images |
| `BUN_PUBLIC_TMDB_API_KEY` | client | was `NEXT_PUBLIC_TMDB_API_KEY` |
| `SIGNUP_CODE` | server | was `NEXT_PUBLIC_SIGNUP_CODE`; checked by `/api/signup/verify`, never sent to the browser. Sign-up is disabled if unset |
| `TRUST_PROXY` | server | set `true` behind a reverse proxy so sign-up rate limiting uses `X-Forwarded-For` |
| `TMDB_API_KEY` | scripts | used by `src/scripts/backfill-film-data.ts` |
| `ARCON_API_KEY` | server | used by `/api/proxy` |
| `ARCON_PROXY_HOSTS` | server | comma-separated hosts `/api/proxy` may fetch; defaults to `arcon-api.duckdns.org` |
| `PORT` | server | defaults to 3000 |

## API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/posts?type=&authorId=` | public |
| GET | `/api/posts/:id` | public |
| POST | `/api/posts` | admin |
| PUT / DELETE | `/api/posts/:id` | admin |
| POST | `/api/upload` | admin |
| GET | `/api/me` | signed in |
| POST | `/api/signup/verify` | public, rate-limited |
| GET | `/api/proxy?url=` | public, allowlisted hosts only |
