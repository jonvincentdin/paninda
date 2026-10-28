# PANINDA — EXACT GITHUB REPOSITORY INITIALIZATION SPECIFICATION

You are initializing the GitHub repository for Paninda. Treat this specification as mandatory configuration, not a general checklist.

## A. Repository identity

Create the following repository:

- Repository name: `paninda`
- Visibility: Private
- Default branch: `main`
- Description: `Paninda — Cross-platform neighborhood marketplace for customers and local stores`
- Website: Leave unset until the production website exists.
- Topics: `expo`, `react-native`, `typescript`, `supabase`, `postgresql`, `mobile-app`, `ecommerce`, `philippines`
- Issues: Enabled
- Pull requests: Enabled
- Projects: Optional
- Discussions: Disabled initially
- Wiki: Disabled initially; keep project documentation in `/docs`
- Releases: Enabled
- Merge methods: Squash merging enabled; disable merge commits. Rebase merging is optional.
- Delete head branches after merging: Enabled.

Do not create a public repository. Do not invent a GitHub owner or username. Use the authenticated account's actual identity and verify the repository's full URL.

## B. Required branch structure

Use these branches and naming conventions:

- `main`: stable, reviewed, releasable code.
- `feat/<feature-name>`: new features.
- `fix/<issue-name>`: bug fixes.
- `chore/<task-name>`: maintenance and setup.
- `docs/<topic>`: documentation.
- `refactor/<topic>`: internal restructuring.
- `test/<topic>`: testing improvements.
- `release/<version>`: release preparation when necessary.

Do not create permanent `develop`, `staging`, or `production` branches without a demonstrated need. Use deployment environments and release tags instead.

The first initialization branch is `main`. Create feature branches only when work requires them.

## C. Main branch ruleset

Create a repository branch ruleset named:

`Paninda Main Branch Protection`

Configuration:

- Enforcement status: Active.
- Target branches: Include the default branch `main`.
- Require a pull request before merging: Enabled.
- Required approving reviews: One when another reviewer is available.
- Dismiss stale approvals: Enabled where supported.
- Require conversation resolution: Enabled.
- Require status checks before merging: Enabled after CI checks have run successfully and GitHub exposes their exact names.
- Require branches to be up to date before merging: Enabled if compatible with the selected CI workflow.
- Block force pushes: Enabled.
- Restrict deletions: Enabled.
- Require linear history: Enabled if squash merging is configured.
- Required deployment environments: None initially.
- Required signed commits: Optional; do not enable until signing is configured and tested.
- Bypass list: No ordinary contributor or application receives bypass privileges. Preserve only the unavoidable repository-owner administration capability supported by GitHub.

Important: Do not make branch protection depend on a status-check name that has never appeared in GitHub Actions. First create the CI workflow, let it run, inspect its reported check names, and then configure the exact required checks.

For a solo developer, do not create a policy that permanently prevents progress because a second reviewer does not exist. Document the review limitation and use a deliberate, owner-controlled exception if needed.

If GitHub does not support a requested rule for this account or repository, record the limitation and provide the exact manual configuration required. Never claim an unsupported setting is enabled.

Official documentation:
https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository

## D. Repository security settings

Configure the following where supported:

- Enable secret scanning.
- Enable push protection for detected secrets.
- Enable dependency alerts.
- Enable Dependabot security updates.
- Enable GitHub Actions.
- Use least-privilege workflow permissions.
- Prevent secrets from being exposed to pull requests from untrusted forks.
- Use GitHub environment protection for production deployment credentials.
- Require explicit approval for production deployment jobs.
- Do not store credentials in repository variables when GitHub secrets are appropriate.
- Do not store production secrets in source files or committed `.env` files.

If a feature is unavailable for a private repository on the current GitHub plan, document the limitation instead of changing the repository to public.

## E. Required repository layout

Initialize the repository with this structure:

    paninda/
    ├── .github/
    │   ├── ISSUE_TEMPLATE/
    │   │   ├── bug_report.yml
    │   │   └── feature_request.yml
    │   ├── workflows/
    │   │   ├── ci.yml
    │   │   └── codeql.yml
    │   └── PULL_REQUEST_TEMPLATE.md
    ├── app/
    ├── assets/
    │   ├── branding/
    │   ├── fonts/
    │   ├── icons/
    │   └── images/
    ├── docs/
    │   ├── architecture.md
    │   ├── database.md
    │   ├── deployment.md
    │   ├── design-system.md
    │   ├── development-setup.md
    │   ├── github-workflow.md
    │   ├── release-checklist.md
    │   ├── security.md
    │   ├── testing.md
    │   └── decisions/
    ├── src/
    ├── supabase/
    │   ├── functions/
    │   ├── migrations/
    │   └── seed.sql
    ├── tests/
    ├── .editorconfig
    ├── .env.example
    ├── .gitattributes
    ├── .gitignore
    ├── .nvmrc
    ├── .prettierignore
    ├── .prettierrc.json
    ├── CONTRIBUTING.md
    ├── CHANGELOG.md
    ├── README.md
    ├── SECURITY.md
    ├── app.json
    ├── eas.json
    ├── eslint.config.js
    ├── package.json
    ├── package-lock.json
    └── tsconfig.json

Adapt this structure to the actual Expo scaffold where necessary. Do not create duplicate configuration files or leave empty directories represented by meaningless placeholder files.

## F. Initial project configuration

Use:

- Expo.
- React Native.
- React Native Web.
- Expo Router.
- TypeScript strict mode.
- npm and `package-lock.json`.
- A supported Node.js LTS release.
- ESLint.
- Prettier.
- A compatible unit testing framework.
- Supabase client libraries compatible with Expo.
- EAS build profiles.

Use the current stable and mutually compatible package versions supported by the chosen Expo SDK. Verify versions rather than hardcoding outdated package combinations.

Create scripts in `package.json` for the checks that are actually configured, including:

- `start`
- `android`
- `ios`
- `web`
- `lint`
- `typecheck`
- `format:check`
- `test`
- `build:web`

Add other scripts only when their implementation exists.

Use Expo-compatible commands and avoid unnecessary native dependencies.

## G. Initial `.env.example`

Create a committed template containing placeholders, for example:

    EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY

Use the key format recommended by current Supabase documentation.

Never place the Supabase service-role key or other privileged credentials in `EXPO_PUBLIC_*` variables.

Ignore real local environment files. Verify that `.env.example` is not accidentally ignored.

## H. GitHub Actions CI workflow

Create `.github/workflows/ci.yml`.

Trigger on:

- Pull requests targeting `main`.
- Pushes to `main`.

Use minimal permissions, normally read-only repository contents for validation jobs.

The workflow must:

1. Check out the code.
2. Set up the selected Node.js version.
3. Enable npm caching where appropriate.
4. Install dependencies with `npm ci`.
5. Run `npm run format:check`.
6. Run `npm run lint`.
7. Run `npm run typecheck`.
8. Run `npm test -- --runInBand` only if the selected test runner supports that argument; otherwise use its correct non-watch CI command.
9. Run the Expo web production export.
10. Preserve diagnostic output when a job fails.

Ensure each script exists and succeeds locally before treating CI as ready.

Do not require production credentials to run ordinary CI. Do not deploy production builds from pull requests.

Add security analysis in a separate compatible workflow. Do not invent results or claim that a scan ran if it did not.

## I. Initial Git setup

Inspect the workspace first. If no Git repository exists, initialize it in the project root, not in an accidental parent or nested directory.

Use `main` as the initial branch.

Configure a consistent line-ending policy using `.gitattributes` and `.editorconfig`.

Review the initial files and check for secrets before staging.

Create the initial commit using:

    chore(init): initialize Paninda project foundation

Configure `origin` to point to the verified private GitHub repository. Do not embed tokens in the remote URL.

Push `main` only after confirming the remote and reviewing the commit.

If the GitHub repository already contains files or commits, inspect and reconcile histories rather than overwriting the remote.

## J. Pull request and issue templates

The pull request template must include:

- Summary.
- Related issue.
- Type of change.
- Screenshots for UI changes.
- Tests performed.
- Database migrations.
- Security and privacy considerations.
- Environment or configuration changes.
- Known risks and rollback considerations.

The bug report template must request:

- Expected behavior.
- Actual behavior.
- Reproduction steps.
- Platform and device.
- Relevant application version.
- Sanitized logs, if available.

The feature request template must request:

- Problem being solved.
- Intended users.
- Expected behavior.
- Acceptance criteria.
- Security, privacy, and data-integrity implications.

Warn users never to paste passwords, access tokens, customer information, or other secrets into issues.

## K. Documentation requirements

README.md must contain:

- Project overview.
- Features.
- Platform support.
- Technology stack.
- Local setup.
- Environment variables.
- Run commands.
- Testing commands.
- Database setup and migration instructions.
- Android build instructions.
- iOS build instructions.
- Web deployment instructions.
- Links to architecture, contribution, and security documentation.

CONTRIBUTING.md must define branch naming, commits, pull requests, local checks, and migration rules.

SECURITY.md must describe supported reporting procedures and explain that vulnerabilities should not be disclosed publicly before they can be addressed.

docs/github-workflow.md must explain the complete feature-branch, pull-request, CI, review, merge, and release workflow.

docs/development-setup.md must document the required software, exact setup commands, environment configuration, and troubleshooting.

## L. Required initialization verification

Before declaring initialization complete, verify and report:

- [ ] Correct local repository root.
- [ ] Correct repository name and visibility.
- [ ] Correct `origin` URL.
- [ ] Correct default branch.
- [ ] Initial commit exists.
- [ ] Initial commit contains no real secrets.
- [ ] Required files exist and contain useful content.
- [ ] `.gitignore` protects local secrets and generated files.
- [ ] `npm ci` succeeds.
- [ ] Formatting check passes.
- [ ] Lint passes.
- [ ] TypeScript check passes.
- [ ] Tests pass.
- [ ] Web export passes.
- [ ] GitHub Actions workflow runs.
- [ ] Required CI status-check names have been verified.
- [ ] Main branch protection has been applied or explicitly documented as pending.
- [ ] Dependency and secret security settings have been checked.
- [ ] No unreviewed production deployment is enabled.

For each item, report one of:

- `PASS` — verified successfully.
- `FAIL` — attempted and failed, with the error.
- `BLOCKED` — requires access, credentials, or infrastructure.
- `NOT APPLICABLE` — with a reason.

Never label an item `PASS` based only on the presence of a configuration file.

## M. Execution instruction

Complete this repository specification before moving to application feature implementation.

First inspect the current workspace and GitHub access. Then initialize or reconcile the repository, create the real configuration and documentation files, run checks, configure available GitHub settings, and verify the result.

After the foundation is verified, proceed to the Paninda application milestones: Expo scaffold, Midnight Market design system, authentication, database security, customer store discovery, seller inventory, reservations, POS, receipts, cross-platform testing, and deployment.

Do not stop after describing the intended setup. Execute everything you can safely execute with the available access, and identify precisely what still requires manual action.