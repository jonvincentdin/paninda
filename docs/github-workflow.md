# GitHub workflow and governance

## Identity and verified settings

The intended repository is [jonvincentdin/paninda](https://github.com/jonvincentdin/paninda), **private**, with `main` as its default branch. Description: “Paninda — Cross-platform neighborhood marketplace for customers and local stores.” Website stays unset until a production website exists.

Topics: `expo`, `react-native`, `typescript`, `supabase`, `postgresql`, `mobile-app`, `ecommerce`, `philippines`. Issues and Actions are enabled. Discussions and Wiki are disabled. Pull requests and Releases are repository capabilities; no release is published by M0.

Squash merging is enabled. Merge commits and rebase merges are disabled. Merged head branches are automatically deleted. Actions default to read-only contents; workflow-generated PR approvals are disabled. Dependencies and GitHub Actions have weekly Dependabot update configuration. Dependency alerts and automated security fixes were enabled and read back through the API.

The first npm updater exposed npm 12 engine and peer-upgrade conflicts. The npm engine policy now supports npm 11.17–12, while remaining strict. npm version updates use `lockfile-only` to preserve Expo's declared peer ranges; manifest/SDK upgrades require the weekly manual review in CONTRIBUTING.md. Audits and alerts remain active. The first GitHub Actions updater successfully opened separate upgrade proposals.

## Branch and review policy

`main` is intended to be releasable. Use short-lived `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `test/`, or justified `release/` branches. There are no permanent environment branches. The first bootstrap commit is made on `main`; subsequent meaningful changes go through PRs.

PRs must include the problem/result, tests, relevant screenshots, migration details, security/privacy changes, environment requirements and rollback notes. Resolve conversations and run all checks on the newest commit. Keep the branch current, review the final diff and squash merge. Never force-push shared branches or bypass failed checks.

The collaborator API returned only `jonvincentdin` with admin access. Require one independent approval once another reviewer is available. For now, the owner records self-review and verification in the PR before merging; an author cannot approve their own PR. CODEOWNERS names the verified owner but does not provide an independent review.

## Branch protection: blocked by account capability

On 2026-10-28, `GET /repos/jonvincentdin/paninda/rulesets` returned HTTP 403: “Upgrade to GitHub Pro or make this repository public to enable this feature.” The repository remains private. No ruleset is claimed as active; current review/check policy is procedural, not enforced by GitHub.

When an eligible plan is available, open **Settings → Rules → Rulesets → New branch ruleset**:

1. Name: `Paninda Main Branch Protection`; enforcement **Active**.
2. Target the default branch `main`.
3. Require PRs and conversation resolution. Require one approval with another reviewer; for the current solo-owner policy use zero approvals and document why. Dismiss stale approvals where supported.
4. After successful CI runs, use the exact check names verified in `docs/m0-verification.md`. Require them and require up-to-date branches.
5. Block force pushes and deletions; require linear history.
6. No required deployments or signed commits initially. Add no ordinary contributor or app to a bypass list.
7. Save and read back every rule; verify expected PR behavior before describing protection as enabled.

See [GitHub ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) and [creation instructions](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository).

## Security capability limits

GitHub returned HTTP 422 when enabling secret scanning/push protection (“Secret scanning is not available for this repository”), and HTTP 404 when reading secret alerts (“Secret scanning is disabled”). Code scanning default setup returned HTTP 403. These features are not configured; a private repo on this account must not be made public to obtain them.

`security.yml` runs ESLint security rules, a dependency audit, and Gitleaks history scanning instead of an ineligible CodeQL workflow. Gitleaks is pinned to 8.30.1 with a verified archive checksum and redacted output. These are useful checks but **not equivalent coverage to CodeQL or GitHub push protection**: CI runs after a push. A `codeql.yml` that cannot run is intentionally omitted. Reassess entitlement before adding it. [Code scanning availability](https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning).

In Settings → Security / Advanced Security, enable secret protection and code security only if GitHub offers them for the repository's ownership and plan. Read back the enabled state. Do not assume upgrading to Pro enables every advanced-security feature.

## CI and release controls

CI triggers on PRs into `main` and pushes to `main`. The security workflow also runs weekly. No `pull_request_target` workflow executes contributor code. Jobs have read-only contents, pinned official Actions, bounded execution time, and no production credentials. Checkout does not persist credentials; coverage diagnostics are retained for seven days. Logs remain in Actions.

No deployment workflow, production credentials, or deployment environment is provisioned. Before production, configure the selected host, GitHub environment protection and an explicit approval process; if the plan cannot enforce required reviewers, document a controlled manual release process before adding deployment credentials.

Use versioned tags and release notes only after the release checklist passes. Do not claim builds, scans or deployments ran because a configuration file exists.
