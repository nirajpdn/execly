# Contributing to Execly

## Prerequisites

- **Node.js** 18+
- **pnpm** (this repo does not use npm or yarn)

## Setup

```bash
pnpm install
pnpm dev
```

The dev server starts at `http://localhost:5173`. There is no backend — all compilation and execution run in the browser.

## Code style

Formatting is handled entirely by **Prettier**. A pre-commit hook (via Husky + lint-staged) auto-formats all staged `.ts`, `.tsx`, `.js`, `.jsx`, `.css`, `.json`, and `.md` files before every commit. You can also run it manually:

```bash
pnpm format
```

There is no separate linter (ESLint, etc.) — Prettier is the only enforced style tool.

## Submitting changes

1. Fork the repo and create a branch from `main`.
2. Make your changes. Keep each PR focused on a single concern.
3. Ensure `pnpm build` succeeds before opening a PR.
4. Open a pull request against `main` with a clear description of what changed and why.

## Architecture notes

Before making changes, read `CLAUDE.md` for an overview of the data flow, CodeMirror compartment pattern, and other non-obvious decisions baked into the codebase.

A few areas that require extra care:

- **`src/utils/runner.ts` — sandbox globals whitelist**: The `SANDBOX_PARAM_NAMES` array controls what user code can access. Adding globals here gives user code real browser access; be deliberate.
- **`src/components/Editor.tsx` — CM6 initialization effect**: The editor is initialized once (empty deps array). Lang/theme changes reconfigure compartments rather than remounting. Avoid adding state to the init `useEffect` or you will break the undo history.
- **`src/utils/linter.ts`**: Diagnostics run both inline (CM6 squiggles) and at run-time (Problems panel). Changes to diagnostic logic affect both surfaces.
