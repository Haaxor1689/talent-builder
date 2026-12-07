## Validation commands (run from repo root, Bun + PowerShell)

- Typecheck: `bun run typecheck`
- Lint: `bun run lint` (single files: `bunx oxlint <paths>`); prefer autofix `bun run lint:fix` over just reporting
- Format: prefer writing with `bun run format` (or `bunx oxfmt <paths>`) over `bun run format:check`, which only reports
- Unused code/deps: `bun run knip`
- Tests: `bun run test` (single: `bun test <path>`; tests are `*.test.ts(x)` next to sources)
- Everything: `bun run check`
- Don't run `bun run build` for validation (it runs DB migrations).
- Git inspection: `git --no-pager status --short`, `git --no-pager diff --stat`, `git --no-pager log -n 10 --oneline`, `git --no-pager diff --check`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
