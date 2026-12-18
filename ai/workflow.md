# Workflow

## Package manager

- pnpm only (version pinned in the root `package.json`). Never run `npm install`
  or create `package-lock.json`.
- Add a dependency to one package: `pnpm --filter @aissistant/<pkg> add <dep>`.
- Workspace packages are referenced as `"@aissistant/shared": "workspace:*"`.

## Planning with OpenSpec

Non-trivial features go through OpenSpec in `openspec/`:

1. Explore the idea, then propose a change (`openspec/changes/<name>/` with
   proposal, specs, design, tasks).
2. Implement by working through `tasks.md`, ticking each box when its
   verification passes.
3. Archive the change when done; its specs merge into `openspec/specs/`.

Check `openspec/specs/` for existing behavior before changing it.

## Before calling work done

- Run the checks listed in `ai/frontend.md` and `ai/backend.md` for the
  packages you touched.
- For UI changes, load the page in the browser and exercise the change.

## Git

- Work on a feature branch, not `main`.
- Do not commit `.env` or anything with secrets.
