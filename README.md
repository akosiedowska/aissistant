# aissistant

A personal assistant web app: chat, calendar, and document upload with search
over document content (planned). This repository is a pnpm workspace with a
React client, a Fastify API and a shared package of zod schemas.

## Requirements

- Node.js 22 or newer
- pnpm 10 (`corepack enable` picks up the version pinned in `package.json`)
- Docker (for the local Postgres database)

## Setup

```sh
pnpm install
cp .env.example .env
```

Then set `SESSION_SECRET` in `.env` to a random string of at least 32
characters, for example the output of:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run

```sh
pnpm db:up        # start Postgres (pgvector) on localhost:5442
pnpm db:migrate   # apply database migrations
pnpm dev          # start client and server
```

Open http://localhost:5173. The home page shows the server and database
status. The client forwards `/api/*` requests to the server on port 3000.

## Scripts

| Command            | What it does                                   |
|--------------------|------------------------------------------------|
| `pnpm dev`         | Run client (Vite) and server (Fastify) together |
| `pnpm db:up`       | Start the Postgres container and wait until ready |
| `pnpm db:down`     | Stop the container (data is kept in a volume)  |
| `pnpm db:generate` | Create a SQL migration from schema changes     |
| `pnpm db:migrate`  | Apply pending migrations                       |
| `pnpm db:studio`   | Open Drizzle Studio to browse data             |

## Layout

```
client/   React SPA: TanStack Router + Query, zustand, shadcn, Tailwind
server/   Fastify API with Drizzle ORM
shared/   zod schemas and types used by client and server
ai/       shared rules for AI coding assistants (Claude Code, Cursor)
openspec/ feature specs and change proposals
```

See [ai/project.md](ai/project.md) for conventions.
