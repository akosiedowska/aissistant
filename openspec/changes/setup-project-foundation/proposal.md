# Proposal

## Why

The app (chat, calendar, document upload with RAG search later) needs a working
frontend and backend foundation before any feature can be built. Today `client/`
is a bare Vite + React + Tailwind + shadcn scaffold and `server/` is an empty
package. Sign-in/sign-up, the first feature, depends on routing, data fetching,
shared validation, an HTTP server and a database being in place. The project also
needs shared AI-assistant guidance that both Claude Code and Cursor read from one
source.

## What Changes

- **client**: add TanStack Router (file-based routes via the Vite plugin), TanStack
  Query, zustand, zod, react-hook-form with `@hookform/resolvers`, router and query
  devtools, and the shadcn components the navbar and auth forms will need (input,
  label, field, card, dropdown-menu, avatar, sonner). Replace the placeholder
  `App.tsx` with a root route and providers. Add a dev proxy from `/api` to the
  server.
- **server**: bootstrap a TypeScript Fastify app with `fastify-type-provider-zod`,
  `@fastify/cookie`, Drizzle ORM with the `postgres` driver, `drizzle-kit` for
  migrations, `@node-rs/argon2` for password hashing (used by the auth change),
  `tsx` for dev, env loading, and a `GET /api/health` route to check the stack
  end to end.
- **shared**: new pnpm workspace package that holds the zod schemas and types
  imported by both client and server.
- **root**: `docker-compose.yml` running Postgres with pgvector (ready for RAG),
  `.env.example`, and root scripts to run client and server together.
- **AI guidance**: an `ai/` folder as the single source of project rules, with
  `CLAUDE.md` importing it via `@` imports and `.cursor/rules/*.mdc` files that
  reference it, scoped by folder.

Out of scope: auth tables, sessions, sign-in/sign-up pages and the navbar. Those
come in a follow-up change built on this one.

## Capabilities

### New Capabilities

None. This change sets up tooling, dependencies and project structure, and adds
no user-facing behavior, so `skip_specs: true` is set in `.openspec.yaml`.

### Modified Capabilities

None.

## Impact

- `client/package.json`, `client/vite.config.ts`, `client/src/**` (new `routes/`,
  providers, shadcn components)
- `server/**` (new app; currently empty)
- New `shared/` package; `pnpm-workspace.yaml` gains `shared`
- New root files: `docker-compose.yml`, `.env.example`, `CLAUDE.md`, `ai/*.md`,
  `.cursor/rules/*.mdc`; root `package.json` scripts
- Local development needs Docker for Postgres
