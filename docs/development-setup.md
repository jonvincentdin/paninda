# Development setup

M1 opens a customer-first preview without backend credentials. Settings describes connection status; Home remains focused on navigation. To inspect the production web export locally, run `npm.cmd run build:web` and `npm.cmd run preview:web`, then open `http://127.0.0.1:4173`. Run `npm.cmd run test:web` in a second terminal for the Chromium regression suite.

## Verified workstation

On 2026-10-28 the workstation had Node 24.19.0, npm 11.17.0, Git 2.55.0, GitHub CLI 2.103.2, VS Code 1.143.1, and the ESLint, Prettier, EditorConfig, YAML and Expo Tools extensions. GitHub CLI authenticated as `jonvincentdin` with `repo` and `workflow` scopes. Recheck authentication if pushing fails; do not paste tokens into chat or source.

`.nvmrc` documents the Node version. It does not install or activate Node automatically on Windows. Use an existing version manager if you have one, or install the matching official Node version. npm 11 ships with the verified Node installer. Docker and Android Studio are not prerequisites for the agreed workflow.

The accepted npm range is `>=11.17.0 <13` so Dependabot's npm 12 updater can maintain the lockfile. npm 11.17.0 remains the workstation/CI baseline. Node and npm engine checks remain strict; do not bypass them.

## Existing checkout

```powershell
Set-Location E:\Github\Paninda
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run web
```

For a new checkout, clone the private repository with your authenticated Git setup first. Never create a nested `Paninda/paninda` project. `npm ci` installs the committed dependency graph. Use `npm.cmd` and `npx.cmd` when PowerShell blocks `.ps1` shims.

## Configuration

M0 opens without credentials and displays setup feedback. Do not create a cloud project just to run CI.

When beginning backend work:

1. Sign into the [Supabase dashboard](https://supabase.com/dashboard), create a development project, select an appropriate region, and save its database password in a password manager.
2. Copy `.env.example` to ignored `.env.local`.
3. Set the project's URL and publishable key from its Connect/API settings. Use the current `sb_publishable_…` key. The parser intentionally rejects legacy JWT and privileged keys; migrate to a publishable key rather than weakening validation.
4. Restart Expo. “Public configuration is present” only means local shape validation succeeded; it does not prove a backend connection or valid RLS.

Do not commit `.env.local`. Expo inlines `EXPO_PUBLIC_*` values into bundles; treat all of them as public. Never use this prefix for service-role keys, database passwords, signing files or payment credentials.

The parser accepts an HTTPS project origin without credentials, query, fragment or path. It reports incomplete or malformed configuration without printing values. Local HTTP Supabase support would require a deliberate development-only change if the optional Docker workflow is adopted.

## Run and validate

| Command                    | Purpose                                                            |
| -------------------------- | ------------------------------------------------------------------ |
| `npm.cmd start`            | Expo dev server and device connection options                      |
| `npm.cmd run web`          | Browser development                                                |
| `npm.cmd run android`      | Launch an available Android target                                 |
| `npm.cmd run ios`          | Launch an iOS simulator on a Mac; unavailable on Windows           |
| `npm.cmd run format`       | Apply formatting                                                   |
| `npm.cmd run format:check` | Check formatting                                                   |
| `npm.cmd run lint`         | ESLint with zero warnings                                          |
| `npm.cmd run typecheck`    | Strict TypeScript check                                            |
| `npm.cmd run test:ci`      | Toolchain regression checks and unit/component tests with coverage |
| `npm.cmd run check:expo`   | Expo version compatibility and evaluated public config             |
| `npm.cmd run build:web`    | Export static web files to `dist/`                                 |

Run security checks from the README before opening a PR. See [deployment](deployment.md) for cloud builds. Expo Go may lag the newest SDK during a transition; use an SDK-compatible development build for SDK 58 rather than assuming the store's Expo Go supports it.

## Troubleshooting

- A blocked PowerShell npm shim: use `npm.cmd`, not a global execution-policy relaxation.
- Invalid login: run `gh auth status` in your own terminal; network-restricted agent sessions can report misleading failures. If needed, use `gh auth login --hostname github.com --web`.
- Cannot upload workflows: `gh auth refresh --hostname github.com --scopes workflow` and authorize through the browser.
- Port already in use: stop the known dev server or run `npm.cmd run web -- --port 8082`.
- Stale Metro cache: `npx.cmd expo start --clear` after checking versions and configuration.
- Git ownership warning in an agent session: verify the exact checkout/owner first. Use a command-scoped `git -c safe.directory=E:/Github/Paninda …` only for this verified checkout; never trust all directories globally.
- `npm ci` failure: inspect the first error and Node/npm versions; do not delete or replace the lockfile just to bypass it.
