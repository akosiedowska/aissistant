# Backend conventions (server/, shared/)

## Structure

```
server/src/
  index.ts        starts the server (listen + shutdown only)
  app.ts          buildApp(): registers plugins and routes; no listen
  env.ts          zod-validated environment; import `env`, never process.env
  db/client.ts    drizzle instance (`db`) and raw postgres client (`sql`)
  db/schema/      table definitions; re-export every table from index.ts
  routes/         one Fastify plugin per feature, mounted under /api
server/drizzle/   generated SQL migrations (commit them)
```

- Runtime is Node ESM run by `tsx`. Relative imports include the `.ts`
  extension (`import { env } from "./env.ts"`).
- New environment variables go in `env.ts` and `.env.example` together.

## Routes

- Write each feature as `FastifyPluginAsyncZod` and register it inside the
  `/api` prefix in `app.ts`.
- Declare `schema.body`, `schema.params`, `schema.querystring` and
  `schema.response` with zod. Request/response schemas that the client also
  uses belong in `shared/src/` and are exported from `shared/src/index.ts`.
- Response schemas are enforced: fields not in the schema are stripped, so
  never rely on that to hide data; select only what you mean to return.

## Database (Drizzle)

- Change tables in `src/db/schema/`, then `pnpm db:generate` and review the SQL
  before `pnpm db:migrate`. Do not edit applied migrations.
- Use the query builder or `db.query.*`. For raw SQL use the `sql` tagged
  template, which parameterizes values; never build SQL by string concatenation.

## Auth and security

- Passwords: hash with `hash()` / `verify()` from `@node-rs/argon2`
  (Argon2id defaults). Never log or return password hashes.
- Sessions: random session id in an httpOnly, `SameSite=Lax` cookie (`Secure`
  in production); store only a hash of the id in the database.
- Return the same error for "unknown email" and "wrong password".

## shared/

- Only zod schemas, inferred types and pure helpers. No Node or browser APIs,
  so both sides can import it.

## Checks

```sh
pnpm --filter @aissistant/server typecheck
pnpm --filter @aissistant/shared typecheck
curl http://localhost:3000/api/health
```
