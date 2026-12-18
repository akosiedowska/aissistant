# Tasks

## 1. Workspace and database

- [x] 1.1 Rename packages to `@aissistant/client` and `@aissistant/server`, add `shared` to `pnpm-workspace.yaml`, and verify `pnpm -r list --depth -1` shows all three packages
- [x] 1.2 Create `shared/` (`package.json` with `exports` pointing at `./src/index.ts`, `tsconfig.json`, `src/index.ts`), add `zod`, and verify `pnpm --filter @aissistant/shared exec tsc --noEmit` passes
- [x] 1.3 Add `docker-compose.yml` (`pgvector/pgvector:pg17`, named volume, port 5432) and `.env.example` (`DATABASE_URL`, `PORT`, `SESSION_SECRET`, `NODE_ENV`), add `.env` to `.gitignore`, and verify `docker compose up -d` brings up a healthy Postgres that accepts `psql` connections
- [x] 1.4 Add root scripts `dev`, `db:up`, `db:down`, `db:generate`, `db:migrate`, and verify `pnpm db:up` / `pnpm db:down` start and stop the container

## 2. Server foundation

- [x] 2.1 Install server dependencies (`fastify`, `@fastify/cookie`, `fastify-type-provider-zod`, `zod`, `drizzle-orm`, `postgres`, `@node-rs/argon2`, `@aissistant/shared`; dev: `typescript`, `tsx`, `drizzle-kit`, `@types/node`), add `tsconfig.json` (ESM, strict), and verify `pnpm install` succeeds with no native build errors
- [x] 2.2 Add `src/env.ts` with zod-validated env, and verify the server exits with a clear error when `DATABASE_URL` is unset
- [x] 2.3 Add `src/db/client.ts`, an empty `src/db/schema/index.ts` and `drizzle.config.ts`, and verify `pnpm db:generate` runs without errors
- [x] 2.4 Add `src/app.ts` (`buildApp()` with zod type provider and `@fastify/cookie`) and `src/index.ts`, plus `dev` script using `tsx watch --env-file=../.env`, and verify `pnpm --filter @aissistant/server dev` starts and logs the listening port
- [x] 2.5 Add `GET /api/health` that runs `select 1`, and verify `curl localhost:3000/api/health` returns `{"status":"ok","db":"ok"}` with the database up and 503 with `"db":"error"` with it down

## 3. Client foundation

- [x] 3.1 Install client dependencies (`@tanstack/react-router`, `@tanstack/react-query`, `zustand`, `zod`, `react-hook-form`, `@hookform/resolvers`, `@aissistant/shared`; dev: `@tanstack/router-plugin`, `@tanstack/react-router-devtools`, `@tanstack/react-query-devtools`), and verify `pnpm install` succeeds
- [x] 3.2 Add the TanStack Router Vite plugin (before `react()`) and the `/api` dev proxy to `http://localhost:3000` in `vite.config.ts`, and verify `pnpm --filter @aissistant/client dev` starts without errors
- [x] 3.3 Create `src/routes/__root.tsx` and `src/routes/index.tsx`, a router with `{ queryClient }` context and `QueryClientProvider` in `main.tsx`, remove `App.tsx`/`App.css`, and verify `routeTree.gen.ts` is generated and `/` renders in the browser
- [x] 3.4 Add `src/lib/query-client.ts` and `src/lib/api.ts` (fetch wrapper with `credentials: "include"` and typed errors), and have the index page show the `/api/health` result via `useQuery`; verify the page shows "ok" with the server running
- [x] 3.5 Add shadcn components with `pnpm dlx shadcn@latest add input label field card dropdown-menu avatar sonner`, mount `<Toaster />` in the root route, and verify the files appear under `src/components/ui/`
- [x] 3.6 Exclude `routeTree.gen.ts` from ESLint, and verify `pnpm --filter @aissistant/client lint` and `pnpm --filter @aissistant/client build` pass

## 4. AI guidance

- [x] 4.1 Write `ai/project.md`, `ai/frontend.md`, `ai/backend.md` and `ai/workflow.md` from the decisions in design.md, and verify every command they mention runs as written
- [x] 4.2 Add root `CLAUDE.md` with `@ai/...` imports, and verify in Claude Code (`/memory`) that the imported files are loaded
- [ ] 4.3 Add `.cursor/rules/project.mdc` (alwaysApply), `frontend.mdc` (globs `client/**`) and `backend.mdc` (globs `server/**`, `shared/**`) that reference the `ai/` files, and verify in Cursor that the frontend rule is attached when editing a file under `client/`

## 5. Integration check

- [x] 5.1 From a clean state run `pnpm install`, `pnpm db:up`, `pnpm dev`, open the client, and verify the page reports the server and database as healthy
- [ ] 5.2 Update the root `README.md` with setup and run steps, and verify a fresh clone works by following them

## Workflow follow-up

- Archive the change after review once all tasks are complete.
