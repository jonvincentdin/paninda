# Contributing to Paninda

This is a private repository. Read `AGENTS.md`, the current milestone, and `docs/github-workflow.md` before starting work. Ask the owner for access; do not redistribute source or customer information.

## Change workflow

1. Update local `main` with a fast-forward pull and inspect `git status`.
2. Create a short-lived branch: `feat/<name>`, `fix/<name>`, `chore/<name>`, `docs/<topic>`, `refactor/<topic>`, `test/<topic>`, or `release/<version>` when justified.
3. Implement a small reviewable change and update its tests and documentation.
4. Run the relevant checks in the README. Confirm the actual results, inspect `git diff --check`, and review the full staged diff.
5. Commit with a Conventional Commit, for example `fix(config): reject privileged Supabase keys`.
6. Push the feature branch and open a PR into `main` using the PR template. Include screenshots for UI changes and explicitly identify untested platforms.
7. Wait for checks on the newest commit. Resolve all review threads. Squash merge, then remove the merged branch.

The bootstrap commit is `chore(init): initialize Paninda project foundation`. There are no permanent `develop`, `staging` or `production` branches. Use deployment environments and tags.

## Review policy

Another qualified reviewer must approve when one is available. Authors cannot approve their own PRs. Currently only `jonvincentdin` is a collaborator: until a second reviewer joins, the owner records a deliberate self-review in the PR, inspects the complete diff, and waits for all CI checks before merging. This is a documented temporary review exception, not permission to skip checks.

Private-repository rulesets are currently blocked by the account plan. The workflow is therefore procedural until GitHub can enforce it. Do not mistake documentation or CODEOWNERS for enforced branch protection.

## Source and dependencies

Use Node 24 and npm with `package-lock.json`. Prefer `npx.cmd expo install <package>` for native dependencies and inspect compatibility before updates. Keep dependencies minimal. Never use forced upgrades or disable strict typing, tests, lint rules, or security checks just to obtain a green build.

Dependabot's npm version updates stay within declared package ranges (`lockfile-only`) to preserve Expo's peer-version matrix. Each week, also review `npm.cmd outdated`, security alerts and Expo release guidance; update pinned direct packages or SDK versions in a dedicated reviewed PR with full checks. npm 11.17 is the standard local/CI version; npm 12 is supported for the hosted updater. `engine-strict` remains enabled.

Commit no real `.env` files, signing material, tokens, generated bundles, local logs or customer data. `.env.example` contains placeholders only. Do not add a license or change repository visibility without the owner's decision.

## Database changes

At the database milestone, introduce versioned SQL migrations with RLS, constraints, isolation tests, and documented rollback/forward-recovery behavior. Never rewrite an already applied shared migration. Test on isolated development data. Ordinary PR CI must never modify production or require production credentials.

## Releases

Update `CHANGELOG.md`, follow `docs/release-checklist.md`, and document required environment changes and recovery steps. Production publication requires explicit approval and configured deployment protections.
