# Paninda working rules

Read this file, [the exact GitHub specification](docs/specifications/github-initialization.md), and [the master brief](docs/specifications/master-project.md) before changing the project. The exact GitHub specification resolves overlapping repository settings in the master brief. The user's current instructions take precedence.

## Milestone scope

Work incrementally. M0 establishes governance and the smallest runnable Expo baseline needed to validate CI; M1 expands the application scaffold. Do not treat the baseline screen as completed product design or authentication. Continue into a new milestone only when the user authorizes it. Track evidence and external limitations in `docs/m0-verification.md` and subsequent milestone reports.

## Repository workflow

- Inspect `git status`, branch, and remotes before editing. Preserve unrelated work.
- The intended remote is the private `https://github.com/jonvincentdin/paninda` repository.
- `main` is the primary branch. After the first bootstrap commit, use short-lived branches and pull requests with Conventional Commit messages.
- Follow [the GitHub workflow](docs/github-workflow.md). Verify checks on the latest PR commit before a squash merge. Never bypass a failing check or force-push a shared branch.
- Keep the repository private. Do not publish or deploy without authorization.
- Do not invent account handles, signing identities, application identifiers, licenses, test results, or external service configuration.

## Implementation and security

- Use npm and the committed lockfile, Node 24, strict TypeScript, Expo Router and Expo-compatible dependencies. npm 11.17 is the workstation/CI baseline; npm 12 is supported for automated dependency maintenance.
- In PowerShell, use `npm.cmd` / `npx.cmd` if script execution policy blocks npm shims.
- Keep secrets out of source, logs, issues, screenshots, and `EXPO_PUBLIC_*`. Only public Supabase URLs and publishable keys belong in client configuration.
- Docker is optional. The agreed normal backend workflow uses hosted Supabase; no backend has been provisioned by M0.
- All shop-scoped permissions must ultimately be enforced by RLS and trusted server operations. Client visibility is not authorization.
- Do not implement product transactions or migrations before their milestone and documented data-integrity rules.
- Follow the user-approved clean, bright marketplace direction in `docs/marketplace-redesign-brief.md` and the implemented `DESIGN.md`. This replaces the original Midnight Market theme at the user's request on 2026-10-31. Use “Saved Stores.” Preserve readable mobile layouts, keyboard access, screen-reader roles and text scaling.

## Project design skills

Project-local copies of [Impeccable](.agents/skills/impeccable/SKILL.md) and [Design Taste](.agents/skills/design-taste-frontend/SKILL.md) are installed. The user requires both skills for frontend work from M1 onward. Read and apply their relevant workflows, while preserving the latest user-approved direction and milestone scope. See [skill installation notes](docs/project-skills.md) for provenance, commands and update guidance.

## Verification

Run appropriate checks before committing: formatting, lint, strict typecheck, tests, Expo compatibility/configuration, web export, security lint and dependency audit. Run `git diff --check` and inspect staged content for secrets and generated artifacts. Report command results, browser checks and native-device checks separately. Fix introduced errors; never weaken a check to hide a failure.
