# Hatch Tracker

A web app for running a poultry hatching operation: tracking incubation batches from set date
through hatch, archiving completed batches, rolling up hatch-rate statistics, planning future
hatch cycles around travel/blackout dates, and logging sales of hatched birds/eggs.

Built with Next.js 16 (App Router, TypeScript), Drizzle ORM + PostgreSQL, Auth.js v5
(Credentials), Tailwind CSS v4, and shadcn/ui.

## Prerequisites

- Node.js 22+
- pnpm (`corepack enable` if you don't have it)
- PostgreSQL 16 (locally, or via Docker)

## Local development

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL` / `NEXTAUTH_SECRET` (generate one
   with `openssl rand -base64 32`).
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run migrations against your Postgres instance:
   ```bash
   DATABASE_URL=postgres://... pnpm exec drizzle-kit migrate
   # or, using the same runner the Docker image uses:
   pnpm db:migrate
   ```
4. Seed the 10 global species reference rows:
   ```bash
   pnpm db:seed
   ```
5. Start the dev server:
   ```bash
   pnpm dev
   ```
6. Visit `http://localhost:3000/register` to create your first account (this also creates your
   farm and seeds its default egg sources).

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start the production server (after `pnpm build`) |
| `pnpm lint` | ESLint |
| `pnpm test` | Run Vitest unit tests once |
| `pnpm test:watch` | Run Vitest in watch mode |
| `pnpm db:generate` | Generate a new Drizzle migration from schema changes |
| `pnpm db:migrate` | Apply pending migrations (`drizzle/migrate.js`) |
| `pnpm db:seed` | Seed the 10 global species reference rows (idempotent) |

## Docker

```bash
cp .env.example .env   # fill in NEXTAUTH_SECRET
docker compose up --build
```

This builds the app image (multi-stage `Dockerfile`, Next.js `output: standalone`) and starts it
alongside a `postgres:16-alpine` service. Migrations run automatically on container start before
the server begins serving traffic. For local development with hot reload instead of a production
build, use:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

## Project structure

```
drizzle/                  Migrations, seed script, migration runner
src/
  app/
    (auth)/login, register        Public auth pages
    (app)/...                     Authenticated app shell + feature pages
    api/auth/[...nextauth]/       Auth.js route handler
  server/
    db/                          Drizzle schema + connection
    auth/                        Auth.js config + session helpers
    actions/                     Server actions
  lib/
    calc/                        Pure calculation functions (unit tested)
    validation/                  Zod schemas
  components/
    ui/                          shadcn/ui primitives
    layout/                      App shell nav components
tests/calc/                Vitest unit tests for src/lib/calc
```
