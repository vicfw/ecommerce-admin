# Codex instructions for ecommerce_admin

## Admin UI

- Use Material UI's `Box` component for all layouts, including forms, pages, components, and responsive containers. Do not use MUI `Grid`.
- Build layouts with `Box` and flexbox (`display`, `flexDirection`, `flexWrap`, `gap`) and use mobile-first responsive widths. Prefer `gap` over margins for spacing between siblings.
- Import it as `import Box from "@mui/material/Box";`.

## Cross-project behavior and tests

- When changing user-visible behavior or API behavior used by the apps, add or update the matching Playwright scenario in `../ecommerce_e2e/tests/` during the same work session. Each scenario has one `test()` and a neighboring README following the E2E project's instructions.
- For admin flows, use a separate browser context with a viewport at least 1280px wide. Fix product bugs in the owning app, not with test-only workarounds.
- E2E may be skipped for changes with no observable behavior change or when the user explicitly scopes it out; state the reason briefly.

## Workspace review

- When asked to review, inspect only the uncommitted changes made in the current session across `ecommerce_admin`, `ecommerce_backend`, and `ecommerce_frontend`.
- Check each project's status and diff. Report bugs before cleanup findings, and apply focused fixes unless the user requested review only.
- Do not expand a review to unrelated pre-existing code.

## Safety and project hygiene

- Never update Git configuration, use destructive Git commands, skip hooks, or force-push. Do not commit secrets or `.env` files.
- Do not edit `.env` or put credentials in source. Update `.env.example` when configuration variables change.
- Keep changes focused and preserve existing project conventions.
