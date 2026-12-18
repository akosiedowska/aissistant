# Design

## Context

See proposal.md for motivation. Current state:

- pnpm 10 workspace with `client` and `server`; only the root `pnpm-lock.yaml`.
- `client/`: Vite 8, React 19, TypeScript 6, Tailwind 4 via `@tailwindcss/vite`,
  shadcn with the `base-vega` style (Base UI primitives). `cn` comes from the
  `cn` package (shadcn's compiled clsx + tailwind-merge replacement) and stays.
  The `@/*` alias already maps to `client/src/*` in both tsconfigs and in Vite.
- `server/`: only a `package.json`.
- Development machine is Windows, so native modules that need node-gyp are
  avoided and symlinks are not used.

## Goals / Non-Goals

**Goals:**
- `pnpm dev` at the root starts client and server; the client page reaches
  `GET /api/health` through the Vite proxy, and the health check confirms the
  database connection.
- Zod schemas in `shared/` are imported by both client and server without a
  build step in development.
- One `ai/` folder that both Claude Code and Cursor load.

**Non-Goals:**
- No users, sessions or auth routes (next change).
- No production build or deployment pipeline, no CI.
- No test framework yet.

## Decisions

### Workspace layout

```
aissistant/
+-- client/     @aissistant/client  (Vite SPA)
+-- server/     @aissistant/server  (Fastify API)
+-- shared/     @aissistant/shared  (zod schemas + inferred types)
+-- ai/         shared AI-assistant rules
+-- docker-compose.yml, .env.example, CLAUDE.md, .cursor/rules/
```

Packages are renamed with an `@aissistant/` scope so workspace imports read
clearly (`import { signUpSchema } from "@aissistant/shared"`). Client and server
depend on shared with `"@aissistant/shared": "workspace:*"`.

**shared without a build step:** `shared/package.json` points `exports` at
`./src/index.ts`. Vite and `tsx` both consume TypeScript directly, so no compile
step is needed in development. Alternative: compile shared with `tsc --build`
project references. Rejected for now: extra watch process, no benefit until a
production build exists. Revisit when the server gets a production build.

### Client

- **Routing:** TanStack Router, file-based, with `@tanstack/router-plugin/vite`
  placed before `react()` in the Vite plugin list. Routes live in
  `client/src/routes/`; the generated `routeTree.gen.ts` is committed and
  excluded from lint. A root route (`__root.tsx`) renders an `<Outlet />` and
  devtools; `index.tsx` replaces the current placeholder `App.tsx`.
  Alternative: code-based routes. Rejected: file-based routes give type-safe
  links with less boilerplate, and the route list will grow (chat, calendar,
  documents).
- **Router context:** the router is created with a context holding the
  `QueryClient`, so later `beforeLoad` guards can call
  `queryClient.ensureQueryData(meQuery)` for auth.
- **Data fetching:** one `QueryClient` in `src/lib/query-client.ts`, provided in
  `main.tsx`. A small `src/lib/api.ts` fetch wrapper sends `credentials:
  "include"`, parses JSON and throws a typed error on non-2xx responses.
- **State split:** server state (including the current user, later) lives only in
  TanStack Query. zustand is for client-only UI state (for example theme, sidebar).
  This avoids two sources of truth for the session.
- **Forms:** react-hook-form with `zodResolver` and schemas from shared.
- **shadcn components:** added with `pnpm dlx shadcn@latest add input label field
  card dropdown-menu avatar sonner`, so they match the configured `base-vega`
  style.
- **Dev proxy:** Vite `server.proxy` sends `/api` to `http://localhost:3000`.
  Same origin in development means cookies work without CORS, so `@fastify/cors`
  is not installed.

### Server

- **Runtime:** Node 22+, ESM (`"type": "module"`), TypeScript run with
  `tsx watch src/index.ts` in development. Env loaded via Node's built-in
  `--env-file=../.env` (no dotenv dependency), validated at startup with a zod
  schema in `src/env.ts` (`DATABASE_URL`, `PORT`, `SESSION_SECRET`, `NODE_ENV`);
  the server exits with a clear message if a value is missing.
- **App structure:** `src/app.ts` builds the Fastify instance (`buildApp()`),
  `src/index.ts` only listens. This keeps the app testable with `app.inject()`
  later.

  ```
  server/src/
  +-- index.ts          listen
  +-- app.ts            buildApp(): plugins + routes
  +-- env.ts            zod-validated env
  +-- db/
  |   +-- client.ts     postgres() + drizzle()
  |   +-- schema/       table definitions (empty index for now)
  +-- routes/
      +-- health.ts     GET /api/health
  ```

- **Validation:** `fastify-type-provider-zod` sets the validator and serializer
  compilers, so routes declare zod schemas (from shared where they cross the wire)
  for body, params and response.
- **Cookies:** `@fastify/cookie` registered with `SESSION_SECRET` so the auth
  change can sign cookies.
- **Password hashing:** `@node-rs/argon2` installed now (Argon2id, prebuilt
  binaries). Alternative: bcrypt. Rejected: 72-byte input truncation, not
  memory-hard, native build trouble on Windows.
- **Database access:** Drizzle ORM with the `postgres` (postgres.js) driver.
  `drizzle.config.ts` points at `src/db/schema` and outputs SQL migrations to
  `server/drizzle/`. Scripts: `db:generate`, `db:migrate`, `db:studio`.
  Alternative driver: `pg`. Rejected: postgres.js is ESM-native and needs no
  extra types package.
- **Health route:** `GET /api/health` returns `{ status: "ok", db: "ok" }` after
  running `select 1`; on failure it returns 503 with `db: "error"`.

### Database

- Postgres 17 from the `pgvector/pgvector:pg17` image in `docker-compose.yml`,
  with a named volume and port 5432. The `vector` extension is not created yet;
  the RAG change will add it in a migration.
  Alternative: SQLite. Rejected: RAG needs vector search, and keeping embeddings
  in the main database avoids running a separate vector store.

### Root scripts

Root `package.json`: `dev` runs `pnpm --parallel --filter "./client" --filter
"./server" dev`, plus `db:up` / `db:down` for docker compose and passthroughs for
`db:generate` / `db:migrate`. `.env.example` documents every variable; `.env` is
gitignored.

### AI guidance folder

```
ai/
+-- project.md     what the app is, stack, how to run, workspace layout
+-- frontend.md    router / query / zustand / forms / shadcn conventions
+-- backend.md     fastify / drizzle / zod / migrations conventions
+-- workflow.md    openspec flow, commits, package manager (pnpm only)

CLAUDE.md                        @ai/project.md, @ai/frontend.md,
                                 @ai/backend.md, @ai/workflow.md
.cursor/rules/project.mdc        alwaysApply: true   -> @ai/project.md, @ai/workflow.md
.cursor/rules/frontend.mdc       globs: client/**    -> @ai/frontend.md
.cursor/rules/backend.mdc        globs: server/**, shared/** -> @ai/backend.md
```

`CLAUDE.md` sits at the repo root (Claude Code inlines `@path` imports).
Cursor `.mdc` files hold only frontmatter plus file references, so the rule
text exists once, in `ai/`. Alternative: symlinks from `.claude`/`.cursor` into
`ai/`. Rejected: needs Developer Mode and `core.symlinks` on Windows, and breaks
silently on clones. Alternative: a single root `AGENTS.md`. Rejected: no
per-folder scoping for Cursor.

## Risks / Trade-offs

- [shared exports raw `.ts`, which a future production server build cannot run
  directly] -> Add a build step for shared together with the server's
  production build.
- [Cursor may follow `@file` references in `.mdc` rules less reliably than Claude
  Code inlines imports] -> After setup, check in Cursor that a frontend rule is
  applied; if not, inline a short summary in the `.mdc` file and keep the
  details in `ai/`.
- [`routeTree.gen.ts` changes with every route edit and can cause merge
  conflicts] -> It is regenerated by the plugin, so resolve conflicts by
  regenerating.
- [Docker is required for local Postgres] -> Documented in `ai/project.md` and
  the README; `DATABASE_URL` can point at any Postgres 17 with pgvector instead.
- [Very new major versions (TypeScript 6, Vite 8, React 19) may lack support in
  some plugins] -> Pin versions found to work in the lockfile; fix any
  incompatibility during setup instead of downgrading the whole stack.
