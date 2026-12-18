# Project: aissistant

A personal assistant web app. Planned features: chat, calendar, document upload
with RAG search over document content. Current scope: app shell, navbar,
sign-in / sign-up.

## Stack

| Area      | Choice                                                                 |
|-----------|------------------------------------------------------------------------|
| Frontend  | React 19, Vite, TanStack Router (file-based), TanStack Query, zustand, |
|           | react-hook-form + zod, Tailwind CSS 4, shadcn (`base-vega`, Base UI)   |
| Backend   | Fastify 5, fastify-type-provider-zod, Drizzle ORM, postgres.js         |
| Database  | Postgres 17 with pgvector (Docker)                                     |
| Auth      | Hand-rolled: Argon2id password hashes, httpOnly session cookie         |
| Shared    | zod schemas and inferred types in `@aissistant/shared`                 |

## Workspace layout

```
client/   @aissistant/client   Vite SPA          (see ai/frontend.md)
server/   @aissistant/server   Fastify API       (see ai/backend.md)
shared/   @aissistant/shared   zod schemas/types, imported by both
ai/       rules for AI assistants (this folder)
openspec/ specs and change proposals             (see ai/workflow.md)
```

## Running locally

Requires Node 22+, pnpm 10 and Docker.

```sh
pnpm install
cp .env.example .env      # then set SESSION_SECRET
pnpm db:up                # Postgres on localhost:5442
pnpm db:migrate
pnpm dev                  # client http://localhost:5173, server http://localhost:3000
```

The client proxies `/api/*` to the server, so the browser only talks to
`localhost:5173`. `GET /api/health` reports server and database status.

## Database commands

```sh
pnpm db:generate   # create a SQL migration from schema changes
pnpm db:migrate    # apply migrations
pnpm db:studio     # browse data
pnpm db:down       # stop Postgres (data kept in the docker volume)
```
