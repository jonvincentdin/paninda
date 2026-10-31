# Build and deployment guide

## M0 status

No Expo account/project binding, EAS build, Android signing key, Apple signing identity, bundle identifier, production host, domain or deployment credential has been configured. `eas.json` defines intended profiles; it does not prove native build readiness. `app.json` intentionally omits invented package/bundle identifiers and an EAS project ID. Original icons and splash assets are future milestone deliverables.

## Native cloud build preparation

1. Sign into your intended Expo account: `npx.cmd eas-cli@latest login` and check `npx.cmd eas-cli@latest whoami`.
2. Choose and record owned Android package and iOS bundle identifiers. Configure the real Expo project with `npx.cmd eas-cli@latest build:configure`; inspect every generated change before committing.
3. Configure public environment values in EAS for development, preview and production, each pointing at its intended backend. Secrets must stay in trusted backend services, not `EXPO_PUBLIC_*`.
4. Complete original application assets, platform permissions and signing. The SDK-compatible `expo-dev-client` package supports the development profiles.
5. Review the profile and target account before starting a build.

| Profile         | Purpose                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `development`   | Internal development client; native credentials/device registration may be required |
| `preview`       | Internal Android APK / iOS internal distribution, using preview environment         |
| `ios-simulator` | iOS simulator development build; a Mac is still needed to run it                    |
| `production`    | Android AAB / iOS store release, using production environment                       |

```powershell
npx.cmd eas-cli@latest build --platform android --profile preview
npx.cmd eas-cli@latest build --platform android --profile production
npx.cmd eas-cli@latest build --platform ios --profile development
npx.cmd eas-cli@latest build --platform ios --profile production
```

Run only the command appropriate to the authorized target. Direct Android testing uses APK; Google Play uses AAB. iOS internal distribution and App Store/TestFlight require the appropriate Apple program, signing and devices; an APK is not an iOS artifact. Windows can initiate cloud builds but cannot run the iOS simulator. See [EAS build setup](https://docs.expo.dev/build/setup/).

## Web export

```powershell
npm.cmd run build:web
```

`web.output` is `static`; generated output is `dist/`. For a local preview, run `npm.cmd run preview:web`; the repository's loopback-only server resolves clean URLs and unknown routes consistently with the export. Do not assume a dev-server pass proves the production export.

A compatible static host must serve generated HTML and assets over HTTPS. Select and configure the host before deployment. For this static output, configure clean-URL resolution to generated route HTML and a 404 page; do not blindly rewrite every request to `/index.html` as if this were a single-page output. If output mode changes, document and test the new routing contract, refresh and direct deep links.

Set public Supabase values at **build time**; changing hosting runtime variables does not rewrite an existing client bundle. Use a separate preview environment and backend before production. Verify direct URLs, asset loading, configuration feedback and authorization after deployment.

## Production gates and rollback

No automatic deployment is enabled. Before publication, follow the release checklist, configure protected environments and approval, obtain explicit release authorization, and record build IDs, commit, version, migration versions and public configuration environment.

For web rollback, redeploy the last verified immutable artifact with its matching public configuration. For native rollback, account for store rollout controls and the installed native runtime; use EAS Update only after its runtime/version strategy has been designed. Database changes need their own tested forward fix or recovery; never assume reverting JavaScript reverses a migration.
