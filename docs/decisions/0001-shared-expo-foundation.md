# ADR 0001: Shared Expo application with hosted Supabase

- Date: 2026-10-28
- Status: Accepted for M0

## Context

Paninda must serve customers and neighborhood store staff through Android, iOS and web, while remaining maintainable on Windows without mandatory Android Studio or Docker. The supplied specifications require a private GitHub repository and reproducible checks before product feature work.

## Decision

Use Expo SDK 58, Expo Router, React Native 0.88, React 19.3, React Native Web and strict TypeScript in one npm project. Versions are derived from the published `expo-template-default@58.0.29` and checked against Expo's installation tools. Pin Node 24.19.0 in `.nvmrc`, use npm 11, and commit the lockfile.

Use hosted Supabase for authentication, PostgreSQL and storage when M3 begins. Use RLS and trusted server operations rather than client-only authorization. Use EAS for native cloud builds and a separately configured static host for the web export.

M0 includes a small runnable verification screen because the exact repository specification requires real unit/component tests and web export. It is not the complete M1 scaffold or M2 brand implementation. Supabase connection, native signing, fonts, original icons and features remain explicit future work.

## Consequences

Shared features must be checked on all three targets. Native APIs require platform-aware adapters. Native devices and Apple credentials are still needed for meaningful native validation. Hosted database tests require isolated hosted test infrastructure; not having Docker does not waive RLS testing.

Jest with `jest-expo` is selected because Expo maintains the native mocks and documents React Native Testing Library integration. CI uses no production credentials and does not deploy. Empty asset/migration/function directories and dummy seeds are omitted until real content exists. No license is invented.

## Sources

- [Expo setup](https://docs.expo.dev/get-started/create-a-project/)
- [Expo Router installation](https://docs.expo.dev/router/installation/)
- [Expo testing](https://docs.expo.dev/develop/unit-testing/)
- [Supabase CLI and hosted-project workflow](https://supabase.com/docs/guides/local-development/cli/getting-started)
