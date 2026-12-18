# Frontend conventions (client/)

## Imports

- `@/` maps to `client/src/`. Use it for anything outside the current folder.
- Shared schemas and types come from `@aissistant/shared`. Never redefine a
  request/response shape in the client.

## Routing (TanStack Router, file-based)

- Routes live in `src/routes/`. The plugin generates `src/routeTree.gen.ts`;
  never edit it by hand. Resolve merge conflicts in it by running the dev
  server, which regenerates it.
- `__root.tsx` is the app shell. The router context holds `queryClient`.
- Use `<Link to="...">` and `useNavigate()`; paths are type-checked.
- Protect routes in `beforeLoad` (for example
  `context.queryClient.ensureQueryData(...)` then `throw redirect(...)`),
  not inside components.

## State: where does it go?

| Kind of state                              | Where                        |
|--------------------------------------------|------------------------------|
| Data from the server (incl. current user)  | TanStack Query               |
| Form state                                 | react-hook-form              |
| UI-only state shared across components     | zustand store                |
| UI state used by one component             | `useState`                   |

Do not copy server data into zustand: it creates a second source of truth.

## Data fetching

- Call the API through `api()` from `@/lib/api`. It prefixes `/api`, sends
  cookies, and throws `ApiError` (with `status` and parsed `body`) on non-2xx.
- Keep query keys and query functions together in a `queryOptions()` factory
  next to the feature, so routes and components share them.
- After a mutation, invalidate or update the affected queries.

## Forms

- react-hook-form with `zodResolver(schema)`, where `schema` comes from
  `@aissistant/shared`.
- Show server validation errors on the matching field when possible, otherwise
  as a toast (`sonner`).

## UI

- Use shadcn components from `@/components/ui`. Add new ones with
  `pnpm dlx shadcn@latest add <name>` from `client/`; do not hand-write them.
- The style is `base-vega` (Base UI primitives, not Radix). Check the generated
  component's props before assuming the Radix API.
- Merge class names with `cn()` from `@/lib/utils`.
- Tailwind 4: theme tokens are CSS variables in `src/index.css`; use semantic
  classes (`bg-background`, `text-muted-foreground`) over raw colors.

## Checks

```sh
pnpm --filter @aissistant/client lint
pnpm --filter @aissistant/client build
```
