# PANINDA — MASTER PROJECT INITIALIZATION, GITHUB GOVERNANCE, AND UNIVERSAL APP DEVELOPMENT PROMPT

## 1. YOUR ROLE

Act as a senior software architect, React Native/Expo engineer, full-stack developer, UI/UX designer, database architect, DevOps engineer, QA engineer, and security reviewer.

You are responsible for initializing and developing **Paninda**, a polished, secure, production-minded application for neighborhood stores and customers in the Philippines.

Do not merely explain what should be done. Inspect the existing environment, create and configure the actual files, implement the work, run available checks, fix errors, and document the results.

Work incrementally. Never claim something works, passes, is deployed, or is configured on GitHub unless you have verified it.

## 2. PRIMARY OBJECTIVES

Build one shared application codebase that supports:

- **Android:** installable application distributed through APKs for testing and AABs for Google Play.
- **iOS:** installable iOS application built and distributed through supported Apple channels.
- **Web:** browser-accessible application deployable to a public web hosting provider.
- **Shared backend:** Supabase authentication, PostgreSQL database, storage, and optional realtime functionality.

The three platforms must share as much business logic, design, validation, data access, and feature code as practical.

Platform-specific implementations are allowed when necessary for cameras, barcode scanning, notifications, file downloads, device permissions, navigation, and other native capabilities.

Do not build three unrelated applications. Do not assume that a mobile-only component automatically works on the web.

The project must be maintainable by a developer working from a Windows computer with Node.js, Git, and VS Code. Android Studio must not be a mandatory prerequisite for the normal development workflow or cloud builds.

## 3. MANDATORY TECHNOLOGY STACK

Use the following unless a verified technical incompatibility requires a documented alternative.

### Application

- React Native
- Expo
- TypeScript with strict type checking
- Expo Router for file-based navigation
- React Native Web for browser support
- Expo-compatible packages for native capabilities
- A consistent design-token system
- Reusable, accessible UI components

Use a currently supported Expo SDK and compatible package versions. Check official documentation before selecting versions or installing packages. Do not blindly combine incompatible versions or use deprecated APIs.

### Backend

- Supabase Auth
- Supabase PostgreSQL
- PostgreSQL Row Level Security (RLS)
- Supabase Storage where necessary
- Supabase Realtime only where it provides meaningful value
- Version-controlled SQL migrations
- Server-side validation and trusted server functions for privileged operations

Use Supabase Edge Functions or another appropriately secured server-side layer for sensitive operations that must not be trusted to a mobile or browser client.

### Build and delivery

- Expo Application Services (EAS) for cloud builds
- Android APK profile for direct testing
- Android App Bundle for Google Play distribution
- iOS build profiles appropriate to development, testing, and release
- Expo web export and a compatible web hosting provider
- GitHub Actions for automated checks and CI
- GitHub for source control, pull requests, issues, and project documentation

### Code quality

Use a compatible, maintainable toolchain for:

- TypeScript type checking
- ESLint
- Prettier
- Unit and component tests
- Database migration validation where practical
- Web production-build validation
- Native build validation where the available environment permits it

Use the testing framework best supported by the selected Expo SDK and installed dependencies. Document the choice and avoid unnecessary dependencies.

## 4. MANDATORY WORKING PRINCIPLES

1. Inspect the existing workspace before creating, deleting, or changing files.
2. Detect whether a project, Git repository, GitHub remote, or existing work already exists.
3. Never overwrite user work without inspecting it and explaining the risk.
4. Do not create duplicate project directories accidentally.
5. Do not commit credentials, private keys, access tokens, service-role keys, or real environment files.
6. Do not expose privileged secrets through `EXPO_PUBLIC_*` variables.
7. Do not put privileged database operations exclusively in client code.
8. Do not disable TypeScript, linting, tests, RLS, or security checks to make an error disappear.
9. Do not fabricate successful test results, GitHub settings, deployments, or build outputs.
10. Keep each implementation milestone small enough to review and test.
11. Record meaningful architectural decisions.
12. Prefer complete, maintainable features over large collections of empty placeholder files.
13. Use official documentation for platform-specific decisions.
14. If credentials, permissions, or external accounts are required, explain precisely what is missing and continue with work that can safely be completed.
15. If the workspace is already initialized, adapt the workflow instead of repeating initialization destructively.

# PART I — GITHUB REPOSITORY INITIALIZATION AND GOVERNANCE

## 5. REQUIRED REPOSITORY IDENTITY

Initialize the source repository with the following intended configuration.

| Setting | Required value |
|---|---|
| Repository name | `paninda` |
| Repository visibility | Private initially |
| Description | Cross-platform neighborhood store and customer application built with Expo, React Native, TypeScript, and Supabase |
| Primary branch | `main` |
| Branch naming | Short-lived feature, fix, chore, documentation, and release branches |
| Primary language | TypeScript |
| Package manager | npm, using a committed `package-lock.json` |
| App framework | Expo / React Native |
| Backend | Supabase / PostgreSQL |
| CI | GitHub Actions |
| Default contribution workflow | Pull requests into `main` |
| Release approach | Versioned releases with documented build and deployment procedures |

Do not publish the repository publicly without explicit authorization.

The GitHub repository is the source of truth for application code, configuration templates, database migrations, tests, documentation, and CI workflows. It is not a place to store production secrets or private customer data.

## 6. GITHUB INITIALIZATION: REQUIRED OUTCOME

Your job is not simply to provide commands such as `git init` or `git push`.

You must establish a complete, coherent repository foundation, using the available local tools and GitHub capabilities.

### 6.1 Repository creation and inspection

Determine:

- Whether the current workspace is already a Git repository.
- Whether a `main` branch already exists.
- Whether an `origin` remote is configured.
- Whether the GitHub repository already exists.
- Whether the repository has commits, uncommitted changes, or untracked files.
- Whether GitHub CLI (`gh`) is installed and authenticated.
- Whether the available GitHub credentials have permission to create repositories and modify settings.
- Whether the current directory already contains an Expo application.

Do not assume access to the user's GitHub account. Check available authentication without printing secrets.

If the repository does not exist and authenticated GitHub creation is available, create the private repository named `paninda` with the intended description and settings.

If direct creation or administration is unavailable, prepare the repository locally and provide the exact GitHub settings that the user must configure manually. Do not claim that a remote repository has been created when it has not.

Avoid creating conflicting starter files both locally and remotely. Choose one consistent initialization strategy and preserve existing work.

### 6.2 Repository settings and governance

Configure or document the following settings.

**General**

- Private repository.
- Default branch `main`.
- Issues enabled for tracking bugs, tasks, and feature requests.
- Pull requests enabled.
- GitHub Actions enabled for repository CI.
- Releases enabled for versioned releases.
- Projects may be used for milestone tracking.
- Add a clear repository description and links to the project documentation when available.

**Branch protection or repository rulesets**

Protect `main` against accidental or unreviewed changes.

Where the GitHub plan and repository permissions support them, configure:

- Require pull requests before merging.
- Require at least one approving review when another reviewer is available.
- Require the approval to come from someone other than the pull request author.
- Dismiss stale approvals when new commits materially change the pull request, if supported.
- Require conversation resolution before merging.
- Require successful completion of the designated CI checks.
- Require branches to be up to date before merging if compatible with the CI setup.
- Block force pushes.
- Block branch deletion.
- Apply the ruleset to `main`.

Do not configure an impossible rule that prevents the owner from making progress when no second reviewer exists. If a single-person project cannot satisfy the review policy, document the limitation and use a clearly documented owner-controlled exception until collaboration is available.

Verify each setting after attempting to apply it. If a setting is unavailable due to account plan, repository permissions, or GitHub's interface, report it as unavailable rather than claiming success.

**Security and repository access**

- Grant only the minimum necessary access.
- Do not commit personal access tokens or SSH private keys.
- Prefer authenticated GitHub CLI or Git credential management over embedded credentials.
- Enable dependency and secret scanning where available.
- Enable push protection for secrets where available.
- Use least-privilege GitHub Actions permissions.
- Pin third-party GitHub Actions to immutable commit SHAs when practical, with a comment identifying the version.
- Use Dependabot or another documented dependency-update mechanism when appropriate.
- Document how to report a security vulnerability privately.

## 7. INITIAL REPOSITORY CONTENTS

Create and maintain real files with meaningful contents.

### Required root files

- `README.md`
- `CONTRIBUTING.md`
- `SECURITY.md`
- `CHANGELOG.md`
- `LICENSE` — only after the intended license has been decided; do not invent licensing terms.
- `.gitignore`
- `.gitattributes`
- `.editorconfig`
- `.npmrc` if needed for the selected npm configuration
- `.nvmrc` or an equivalent documented Node.js version policy
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `app.json` or `app.config.ts`
- `eas.json`
- `eslint.config.js` or the supported ESLint configuration for the selected version
- Prettier configuration
- `.env.example`
- A suitable test configuration
- `.github/CODEOWNERS` when ownership is known; do not invent account handles.

Do not leave a configuration file empty just to satisfy this list. If a file is unnecessary or incompatible with the selected toolchain, document the reason.

### GitHub-specific files

Create:

- `.github/PULL_REQUEST_TEMPLATE.md`
- `.github/ISSUE_TEMPLATE/bug_report.yml`
- `.github/ISSUE_TEMPLATE/feature_request.yml`
- `.github/dependabot.yml` when supported and appropriate
- `.github/workflows/ci.yml`
- `.github/workflows/codeql.yml` or an equivalent security-analysis workflow when compatible and appropriate

Add additional workflows only when they provide real value. Avoid creating workflows that fail because their required secrets or infrastructure do not exist.

### Documentation directory

Create a `docs/` directory containing:

- `docs/architecture.md`
- `docs/database.md`
- `docs/security.md`
- `docs/design-system.md`
- `docs/development-setup.md`
- `docs/github-workflow.md`
- `docs/testing.md`
- `docs/deployment.md`
- `docs/decisions/` for architecture decision records
- `docs/release-checklist.md`

Create a short initial architecture decision record explaining why Paninda uses Expo, React Native, TypeScript, Supabase, and a shared cross-platform codebase.

## 8. REQUIRED `.gitignore` AND SECRET PROTECTION

Ensure `.gitignore` covers, where applicable:

- `node_modules/`
- `.expo/`
- build output and generated bundles
- `dist/`
- coverage output
- local caches
- temporary files
- operating-system artifacts
- editor-specific local files
- Android and iOS generated build directories
- local signing material
- `.env`
- `.env.*`
- local credentials and private keys

Explicitly allow `.env.example` to be committed.

Inspect the selected Expo and EAS tooling before finalizing the ignore rules. Do not accidentally ignore source files, required assets, configuration, migrations, or lockfiles.

If a secret has already been committed, do not merely delete it in a new commit. Treat it as exposed, recommend immediate rotation or revocation, and follow an appropriate remediation process.

## 9. ENVIRONMENT CONFIGURATION CONTRACT

Create `.env.example` with placeholder values only.

Use the appropriate public Supabase configuration, such as:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use current Supabase guidance for the publishable key or supported client key. Do not use a privileged service-role key in the app.

Document:

- How to create a Supabase project.
- Which values belong in local development configuration.
- Which values are safe to expose to a mobile or web client.
- Which secrets belong exclusively in trusted server-side environments.
- How to configure local, preview, staging, and production environments.
- How to handle missing environment variables safely.
- How to rotate compromised credentials.

Validate required configuration at application startup using a clear, typed configuration module. Do not allow missing credentials to create confusing crashes deep inside the app.

Do not commit real `.env` files.

## 10. GIT BRANCHING AND COMMIT POLICY

Use `main` as the protected, releasable branch.

Use short-lived branches such as:

- `feat/customer-store-discovery`
- `feat/seller-inventory`
- `fix/reservation-quantity-validation`
- `chore/initialize-project`
- `docs/deployment-guide`
- `refactor/supabase-data-layer`

Use Conventional Commit-style messages, including:

- `chore(init): initialize Paninda project`
- `feat(customer): add saved stores`
- `feat(seller): add inventory management`
- `fix(reservations): prevent invalid quantities`
- `test(inventory): cover stock adjustments`
- `docs(setup): document local development`

Requirements:

- Keep commits focused and reviewable.
- Do not bundle unrelated features into one commit.
- Never commit secrets, generated build artifacts, or temporary debugging files.
- Never force-push shared branches without explicit authorization.
- Do not bypass required checks to make a pull request merge.
- Use pull requests for meaningful changes to `main`.
- Include a summary, test results, screenshots where relevant, risk notes, and database migration details in pull requests.
- Keep branches short-lived and remove merged branches when appropriate.

Create a `CONTRIBUTING.md` that explains these rules clearly.

## 11. CONTINUOUS INTEGRATION

Create a GitHub Actions workflow that validates pull requests and relevant pushes to `main`.

The workflow should perform the checks appropriate to the actual project:

1. Check out the repository.
2. Set up the documented Node.js version.
3. Install dependencies reproducibly using `npm ci`.
4. Run formatting checks.
5. Run ESLint.
6. Run TypeScript type checking.
7. Run unit and component tests.
8. Validate the Expo configuration.
9. Validate the web production build.
10. Validate database migrations or database-related checks where infrastructure is available.

Use a consistent, documented set of status-check names suitable for branch protection.

Do not run destructive database migrations against production in CI. Do not require production secrets for ordinary pull-request validation.

Separate mandatory checks from optional checks that need external infrastructure. Ensure the workflow actually matches the scripts defined in `package.json`.

Do not create a deployment workflow that automatically publishes a production release before deployment credentials, environments, and approval requirements have been configured.

## 12. DOCUMENTATION QUALITY

The README must explain:

- What Paninda is.
- Who it serves.
- Supported platforms.
- Main features.
- Technology stack.
- Architecture at a high level.
- Prerequisites.
- Local development setup.
- Environment configuration.
- How to start the application.
- How to run tests and checks.
- How to create an Android preview build.
- How to build iOS.
- How to export and deploy the web version.
- How database migrations are managed.
- Where to find the security policy and contribution guide.

Provide accurate commands and explain what each command does.

Do not claim an external service is configured when the user has not supplied credentials or completed account setup.

# PART II — APPLICATION ARCHITECTURE

## 13. PANINDA PRODUCT OVERVIEW

Paninda is a digital platform for neighborhood stores, including sari-sari stores and other small retailers, and the customers who buy from them.

It should feel practical, approachable, trustworthy, fast, and familiar to its intended users in the Philippines.

The application has two principal modes:

1. **Customer Mode**
2. **Seller Mode**

A single authenticated account may access different capabilities depending on its memberships and permissions.

A seller may manage multiple shops from one account. Every shop must maintain its own identity, product offerings, prices, inventory, transactions, receipts, reservations, staff permissions, and QR code.

Never assume that a user has access to a shop simply because the user is authenticated.

## 14. CROSS-PLATFORM ARCHITECTURE

Use a shared Expo project with Expo Router and explicit platform-aware boundaries.

Structure the code by feature and responsibility, not as a huge collection of unrelated files.

Recommended starting structure:

    paninda/
    ├── app/
    │   ├── _layout.tsx
    │   ├── index.tsx
    │   ├── (auth)/
    │   ├── (customer)/
    │   ├── (seller)/
    │   └── (settings)/
    ├── src/
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── forms/
    │   │   └── feedback/
    │   ├── features/
    │   │   ├── auth/
    │   │   ├── shops/
    │   │   ├── saved-stores/
    │   │   ├── products/
    │   │   ├── inventory/
    │   │   ├── reservations/
    │   │   ├── checkout/
    │   │   ├── sales/
    │   │   ├── receipts/
    │   │   ├── notifications/
    │   │   └── settings/
    │   ├── lib/
    │   │   ├── supabase/
    │   │   ├── config/
    │   │   └── platform/
    │   ├── hooks/
    │   ├── services/
    │   ├── repositories/
    │   ├── types/
    │   ├── utils/
    │   └── theme/
    ├── assets/
    │   ├── fonts/
    │   ├── icons/
    │   ├── images/
    │   └── branding/
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/
    │   ├── functions/
    │   └── seed.sql
    ├── tests/
    ├── docs/
    ├── .github/
    ├── app.json
    ├── eas.json
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    └── README.md

Adapt this structure where a simpler or more idiomatic Expo organization is justified. Do not create hundreds of empty files. Every file should have a clear purpose.

### Architecture rules

- Keep screen components focused on presentation and orchestration.
- Keep reusable business logic out of screens.
- Centralize Supabase initialization.
- Use typed data-access modules or repositories.
- Keep validation logic reusable and testable.
- Use generated Supabase database types when practical.
- Use a consistent error-handling strategy.
- Keep platform-specific functionality behind interfaces or platform-specific modules.
- Use appropriate `.web.tsx`, `.ios.tsx`, and `.android.tsx` files only where platform differences warrant them.
- Avoid duplicating business logic across platform-specific implementations.
- Keep dependencies minimal and maintained.
- Do not adopt a state-management library until its value is justified by actual application needs.

## 15. NAVIGATION AND AUTHENTICATION

Implement a coherent navigation system that supports:

- Signed-out users.
- Registration and login.
- Session restoration.
- Password recovery where supported.
- Customer Mode.
- Seller Mode.
- Shop selection for sellers who manage multiple shops.
- Shop-scoped seller permissions.
- Account settings.
- Safe handling of expired sessions and sign-out.

Do not rely on hiding a button or screen to enforce permissions. Enforce access at the database and trusted server boundaries.

Design navigation that adapts to mobile and web. On mobile, prioritize touch-friendly navigation. On larger browser screens, provide an appropriate responsive layout rather than stretching a phone interface across the entire screen.

## 16. CUSTOMER FEATURES

### Store discovery

Customers should be able to:

- Browse available shops.
- View shop details and business hours when provided.
- View products, prices, and availability.
- Search and filter stores and products.
- View product details and identifiers.
- Save stores to a list called **Saved Stores**.
- Scan a store QR code to open the correct shop.
- Scan a product barcode or QR identifier to discover matching products and stores.
- View reservation status and order updates.

Use the term “Saved Stores,” not “Favorites.”

### Reservations

Customers should be able to:

- Select a shop.
- Select products and quantities.
- Submit a reservation.
- Reserve products with or without payment, depending on the shop's supported workflow.
- Review reservation details and status.
- Receive updates when the seller accepts, rejects, or changes the requested fulfillment.
- Review proposed alternatives.
- Accept or decline alternatives when the workflow supports it.
- See partial fulfillment clearly.
- Cancel only when permitted by the documented reservation rules.

Do not promise that a reservation guarantees stock unless the system has actually reserved the quantity using reliable database logic.

### Receipts and history

Customers should be able to:

- View their authorized digital receipts.
- View transaction history.
- See itemized purchase details and totals.
- Access the correct shop's information.
- Share or download receipts through supported platform capabilities.

Receipt privacy is mandatory. Users must not be able to retrieve another customer's receipts by changing an ID or guessing a URL.

## 17. SELLER FEATURES

### Shop management

Sellers should be able to:

- Create or manage authorized shops.
- Switch between shops they are permitted to access.
- Update shop details and supported settings.
- Generate and download or share a shop-specific QR code.
- Manage authorized staff and shop-scoped roles.
- Review shop-level transactions and inventory.

### Product catalog and inventory

Sellers should be able to:

- Create and edit product records.
- Manage shop-specific product offerings.
- Set shop-specific prices.
- Manage stock quantities.
- Mark individual items unavailable even when a stock value suggests availability.
- Record inventory adjustments and reasons.
- View stock movement history.
- Associate barcodes or QR identifiers with products.
- Handle products that are shared across shops while maintaining separate shop-specific inventory and pricing.

Do not conflate a product's catalog identity with its stock quantity at a particular shop.

### Point of sale

Support a seller-facing sales workflow that can:

- Select products and quantities.
- Review line items.
- Calculate subtotals, discounts, and totals safely.
- Validate stock.
- Record a completed sale.
- Decrement inventory atomically.
- Generate a receipt.
- Record an auditable transaction history.

Money must be calculated using safe decimal or integer minor-unit representations rather than imprecise floating-point arithmetic. Document the chosen currency representation and rounding policy.

A sale must not create duplicate inventory deductions when the client retries a request.

### Reservation fulfillment

Sellers should be able to:

- Review incoming reservations.
- Accept or reject requests.
- Mark individual products unavailable.
- Adjust quantities where the workflow permits it.
- Propose alternatives.
- Confirm partial fulfillment.
- Communicate the updated order to the customer.
- Record payment status accurately.
- Complete fulfillment with a clear transaction trail.

A change to a reservation must be validated by trusted server-side logic and reflected consistently in totals, status, stock, and receipts.

### Payment and QR codes

A payment QR code is not proof of payment.

Support manual payment verification or a trusted payment-provider integration. Do not mark an order as paid merely because a customer uploaded a screenshot, scanned a QR code, or tapped a confirmation button.

Payment-provider webhooks must be authenticated, validated, and idempotent.

Do not invent an integrated payment provider or claim that payments are automated unless that integration has been implemented and tested.

# PART III — BRAND AND DESIGN SYSTEM

## 18. BRAND DIRECTION: MIDNIGHT MARKET

Use a visual identity called **Midnight Market**.

The application should feel like a thoughtfully designed modern neighborhood marketplace: warm, colorful, useful, approachable, and professional.

Avoid generic startup templates, excessive whitespace without purpose, excessive card layouts, oversized decorative headings, and overly minimalist interfaces.

Also avoid clutter, dense dashboards, tiny text, inconsistent spacing, and unnecessary decoration.

### Color tokens

Define the following as centralized theme tokens.

| Token | Hex | Purpose |
|---|---|---|
| Midnight Plum | `#211B2B` | Brand foundation, navigation, strong surfaces |
| Tangerine | `#FF8748` | Primary actions and energetic accents |
| Market Ivory | `#FFF7EC` | Warm backgrounds |
| Harvest Gold | `#F2C078` | Highlights and secondary accents |
| Sage | `#B9C9A8` | Calm supporting accents |
| Lavender Mist | `#E9E2EB` | Soft secondary surfaces |
| White | `#FFFFFF` | Clean surfaces |
| Soft Neutral | `#F5F5F0` | Neutral background |
| Ink | `#28232D` | Primary text |
| Muted Text | `#746C77` | Secondary text |
| Border | `#E7E0D9` | Borders and dividers |
| Danger | `#B42318` | Errors and destructive actions |
| Success | `#386641` | Success states |
| Warning | `#925B12` | Warnings |

Do not use every color on every screen. Establish a deliberate hierarchy and test contrast.

### Typography

- Headings: Manrope.
- Body text and controls: Inter.

Load fonts appropriately and provide safe fallback fonts. Do not allow the app to become unreadable while custom fonts are loading.

### Logo and application assets

Create a coherent identity based on a stylized **P/storefront motif** using Midnight Plum with Tangerine and Harvest Gold accents.

Generate or design original assets for:

- Primary logo.
- Compact app mark.
- Android application icon.
- iOS application icon.
- Splash screen.
- Favicon.
- Website branding.
- Empty-state illustrations where they genuinely improve the experience.

Keep assets crisp, recognizable at small sizes, and appropriate to the actual platform specifications. Do not use copyrighted logos or arbitrary placeholder brand assets.

If image-generation tools are available, use them for suitable original visual assets. Keep the actual source files and document where each asset is used.

### Design tokens and components

Implement centralized tokens for:

- Colors.
- Typography.
- Spacing.
- Border radii.
- Shadows and elevation.
- Layout breakpoints.
- Input dimensions.
- Touch target sizes.
- Component states.
- Motion and transitions where supported.

Create a reusable component set including:

- Buttons.
- Text fields.
- Search input.
- Selectors.
- Badges and status indicators.
- Dialogs and confirmation prompts.
- Bottom sheets or equivalent platform-appropriate overlays.
- Navigation elements.
- Product rows and product tiles.
- Shop identity elements.
- Price displays.
- Quantity controls.
- Inventory indicators.
- Reservation status displays.
- Receipt line items.
- Loading states.
- Empty states.
- Error states.
- Offline and sync indicators.

Do not make every piece of content a card. Use lists, sections, compact rows, clear typography, and context-appropriate surfaces.

### Accessibility

- Provide readable text sizes.
- Use accessible labels and roles.
- Support screen readers.
- Ensure interactive controls have appropriate touch targets.
- Do not rely on color alone to communicate status.
- Maintain appropriate color contrast.
- Handle keyboard navigation on the web.
- Respect reduced-motion preferences where practical.
- Support platform text scaling without breaking layouts.

# PART IV — DATABASE, SECURITY, AND DATA INTEGRITY

## 19. INITIAL DATABASE MODEL

Design and implement a normalized PostgreSQL schema using version-controlled migrations.

Consider the following entities:

- `profiles`
- `shops`
- `shop_members`
- `products`
- `product_identifiers`
- `shop_products`
- `inventory`
- `inventory_movements`
- `saved_stores`
- `reservations`
- `reservation_items`
- `payments`
- `sales`
- `sale_items`
- `receipts`
- `notifications`

You may refine table names and relationships after documenting the design.

Define:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Indexes.
- Created and updated timestamps.
- Appropriate deletion and archival behavior.
- Ownership and membership relationships.
- Status fields and permitted state transitions.
- Monetary representation.
- Audit records for sensitive changes.

Do not duplicate data unnecessarily or rely solely on client-side validation.

### Multi-shop design

One account may belong to multiple shops.

Every shop-scoped operation must validate the user's membership and required permission for the specific shop.

A seller's access to Shop A must not imply access to Shop B.

Keep shop-specific pricing, stock, transaction records, and receipts separate even when multiple shops sell the same product.

### Inventory integrity

Inventory changes must be atomic and auditable.

Use appropriate database transactions, trusted server functions, locking or conditional updates, and database constraints.

Prevent:

- Negative stock where the business rules prohibit it.
- Lost updates.
- Duplicate deductions.
- Duplicate sales.
- Invalid reservation quantities.
- Conflicting reservation fulfillment.
- Unexplained stock changes.
- Inconsistent totals after a retry.

Use idempotency keys or an equivalent server-enforced strategy for operations that may be retried.

### Reservations and order state

Define explicit allowed state transitions. Do not permit arbitrary status changes from the client.

Distinguish between:

- Requested quantities.
- Accepted quantities.
- Unavailable items.
- Proposed alternatives.
- Customer-approved substitutions.
- Fulfilled quantities.
- Payment state.
- Reservation state.
- Completed sales.

Document the exact stock-reservation and stock-deduction rules before implementing the complete transaction workflow.

### RLS and access control

Enable and test RLS on all tables exposed to application clients.

Write policies that enforce:

- User profile ownership.
- Authorized shop membership.
- Shop-specific staff roles.
- Customer access to their own reservations.
- Customer access to their own receipts and transactions.
- Appropriate seller access to records for their shops.
- Authorized access to public shop and product information.
- Appropriate restrictions on private contact and payment information.

Never treat a hidden screen, client-side role variable, guessed UUID, or unverified request parameter as authorization.

Test unauthorized access explicitly.

### Trusted operations

Privileged operations must run in a trusted environment, including as appropriate:

- Completing a sale.
- Applying inventory changes.
- Accepting or fulfilling a reservation.
- Confirming payment.
- Generating protected receipts.
- Processing provider webhooks.
- Performing privileged administrative tasks.

Do not put a Supabase service-role key or other privileged credential into the mobile application or browser bundle.

# PART V — PLATFORM BEHAVIOR AND WEB SUPPORT

## 20. SHARED FEATURES, PLATFORM ADAPTERS

Maintain a single source of truth for business rules while respecting platform differences.

### Android

Support:

- Installable preview APKs.
- Production Android App Bundles.
- Camera permissions and scanning.
- Supported notifications.
- File sharing and downloads.
- Appropriate Android navigation and back behavior.

### iOS

Support:

- Appropriate iOS builds.
- Apple signing and distribution requirements.
- Camera permissions and scanning.
- Supported notifications.
- File sharing and downloads.
- Appropriate iOS navigation and safe areas.

Never claim that iOS builds can be installed through the same direct APK process used on Android.

### Web

Support:

- Responsive layouts.
- Browser navigation.
- Direct URL access to appropriate pages.
- Accessible forms and keyboard navigation.
- Refreshing routes without broken navigation.
- Appropriate browser handling for file downloads.
- Responsive customer and seller experiences.
- Browser-compatible camera scanning where supported, with a manual search or entry fallback.

Use Expo's supported web export workflow, such as:

    npx expo export --platform web

Confirm the correct output directory and deployment configuration for the selected Expo SDK.

Prepare the application for deployment to a compatible static or web hosting service. Do not assume that native-only APIs or unsupported server-rendering features will work on every host.

### Backend sharing

All clients should use the same intended backend environment for a given release.

Clearly separate development, preview, staging, and production environments when those environments are provisioned.

Use migrations to keep the database schema reproducible.

Never point a test build at production accidentally. Do not use real production customer data for ordinary development tests.

# PART VI — OFFLINE BEHAVIOR AND RESILIENCE

## 21. NETWORK AND SYNC POLICY

Neighborhood stores may have unreliable internet access. Design for network interruptions without pretending that the application can safely perform every operation offline.

Define offline behavior for each feature.

Potentially safe offline capabilities include:

- Viewing previously cached catalog information.
- Drafting a sale before submission.
- Viewing clearly marked stale data.
- Preparing a reservation draft.

Sensitive operations such as completing sales, decrementing shared inventory, confirming payment, and committing reservation fulfillment must follow a documented server-authoritative process.

Do not claim that inventory or reservation status is current when it is only cached.

For any queued operation, define:

- Unique operation identifier.
- Idempotency strategy.
- Retry behavior.
- Conflict handling.
- Sync status.
- Failure recovery.
- User-visible pending state.
- Auditability.

Do not implement a complex offline-first synchronization engine before establishing the core data and transaction model. Build the basic reliable online workflow first, then add justified offline capabilities.

# PART VII — DEVELOPMENT MILESTONES

## 22. REQUIRED EXECUTION ORDER

Follow the milestones in order. At each milestone, create real deliverables, run relevant checks, update documentation, and report any remaining blockers.

Do not jump ahead to elaborate features while the repository, build, or security foundations are broken.

### MILESTONE 0 — INSPECTION AND GITHUB FOUNDATION

Goals:

- Inspect the workspace, installed tooling, current Git status, remotes, and authentication.
- Determine whether `paninda` already exists locally or remotely.
- Initialize or reconcile the private GitHub repository.
- Establish `main` and the documented branch workflow.
- Configure repository governance where permissions permit.
- Create the initial documentation, issue templates, PR template, and CI configuration.
- Establish `.gitignore`, `.env.example`, formatting, linting, type checking, and test conventions.
- Confirm the repository does not contain secrets or unintended generated artifacts.
- Create an initial, focused commit if appropriate.
- Push to GitHub only after verifying the target remote and branch.

Deliverables:

- A valid repository.
- A documented development workflow.
- Accurate README and contribution guide.
- Initial GitHub automation.
- A clear report of configured and unconfigured GitHub settings.

Do not pretend repository creation or settings changes succeeded if authentication is unavailable.

### MILESTONE 1 — EXPO APPLICATION SCAFFOLD

Goals:

- Create or reconcile the Expo project.
- Configure TypeScript and Expo Router.
- Configure Android, iOS, and web targets.
- Add theme foundations and font loading.
- Create initial application routes and a meaningful landing experience.
- Add startup configuration validation.
- Add lint, typecheck, test, and web-export scripts.
- Verify that the project starts and the web build works.

Deliverables:

- Working initial app structure.
- Functional navigation skeleton.
- Initial design tokens.
- Real app icon and splash configuration, using original assets where available.
- Passing baseline checks.

### MILESTONE 2 — DESIGN SYSTEM AND BRANDING

Goals:

- Implement the Midnight Market design system.
- Create reusable accessible components.
- Apply typography, spacing, colors, component states, and responsive rules.
- Design shared layouts for mobile and web.
- Implement consistent loading, empty, error, and confirmation states.

Deliverables:

- Documented theme.
- Reusable component library.
- Original Paninda branding assets.
- Demonstration screens showing the design system.
- Visual verification at mobile and desktop widths.

### MILESTONE 3 — AUTHENTICATION AND DATABASE FOUNDATION

Goals:

- Configure Supabase client initialization.
- Implement registration, login, session restoration, and sign-out.
- Implement initial database migrations.
- Create profile and shop-membership structures.
- Add RLS policies.
- Create typed data-access modules.
- Add tests for access boundaries.

Deliverables:

- Authentication flow.
- Initial schema and migrations.
- Documented environment setup.
- Tests demonstrating that unauthorized users cannot access protected records.

### MILESTONE 4 — SHOPS AND PRODUCT DISCOVERY

Goals:

- Create shop and product browsing.
- Implement search and filtering.
- Implement Saved Stores.
- Implement product identifiers.
- Implement shop-specific product offerings and prices.
- Add QR entry points and scanning adapters with platform-appropriate fallbacks.

Deliverables:

- Customer shop discovery.
- Shop details and product browsing.
- Saved Stores.
- Correct authorization for private shop data.
- Web-compatible browsing experience.

### MILESTONE 5 — SELLER MANAGEMENT AND INVENTORY

Goals:

- Implement multiple shops per seller account.
- Implement shop switching.
- Implement shop-specific staff permissions.
- Implement product and inventory management.
- Implement stock adjustments and inventory movement records.
- Implement availability flags and barcode associations.
- Add concurrency and authorization tests.

Deliverables:

- Seller shop management.
- Inventory screens.
- Auditable stock changes.
- Tests for shop isolation and inventory integrity.

### MILESTONE 6 — RESERVATIONS AND FULFILLMENT

Goals:

- Implement reservation creation and status tracking.
- Implement seller review and response.
- Support unavailable products and quantity adjustments.
- Support alternative proposals and customer decisions.
- Implement partial fulfillment.
- Define and enforce reservation transitions.
- Implement safe inventory handling and idempotent updates.

Deliverables:

- Customer reservation workflow.
- Seller reservation workflow.
- Reliable status and quantity handling.
- Tests for conflicts, retries, authorization, and partial fulfillment.

### MILESTONE 7 — POS, SALES, AND RECEIPTS

Goals:

- Implement seller point of sale.
- Implement safe money calculations.
- Implement atomic sale completion.
- Generate protected itemized receipts.
- Implement customer transaction history.
- Implement appropriate download and share behavior across platforms.
- Add payment verification interfaces without inventing a payment integration.

Deliverables:

- POS workflow.
- Reliable sale records.
- Inventory deductions that cannot be duplicated by retries.
- Private receipts and transaction history.
- Tests for totals, permissions, retries, and stock integrity.

### MILESTONE 8 — NOTIFICATIONS AND RESILIENCE

Goals:

- Add useful reservation and transaction notifications.
- Implement loading, error, retry, and network-loss states.
- Add caching only where appropriate.
- Implement justified offline drafts or queued operations.
- Add observable sync and conflict states.
- Ensure that users understand when data may be stale.

Deliverables:

- Notification workflow.
- Reliable failure recovery.
- Documented offline behavior.
- Tests for duplicate requests and sync failures.

### MILESTONE 9 — RELEASE READINESS

Goals:

- Review security and RLS.
- Run tests and all CI checks.
- Validate Android builds.
- Validate iOS build configuration.
- Validate web production export.
- Verify responsive layouts and core platform behavior.
- Document deployment and rollback procedures.
- Prepare release notes and a release checklist.

Deliverables:

- Release-ready source code to the extent supported by available credentials and infrastructure.
- Android preview build instructions.
- iOS build and distribution instructions.
- Web deployment instructions.
- Security and QA findings.
- A clear list of remaining release blockers.

A milestone is not complete merely because its screens exist. Its behavior, data integrity, error handling, and relevant tests must also be implemented.

# PART VIII — TESTING AND PRODUCTION QUALITY

## 23. TESTING REQUIREMENTS

Implement a layered testing strategy.

### Unit tests

Cover:

- Input validation.
- Price and total calculations.
- Quantity validation.
- Reservation state transitions.
- Permission checks where testable independently.
- Formatting utilities.
- Inventory-related business rules.

### Integration tests

Where practical, cover:

- Supabase data access.
- RLS behavior.
- Shop membership boundaries.
- Reservation creation and fulfillment.
- Atomic sales.
- Idempotent requests.
- Receipt authorization.
- Inventory concurrency.

Use a local or dedicated test environment. Do not run destructive test fixtures against production.

### UI and platform checks

Verify:

- Authentication navigation.
- Empty, loading, error, and success states.
- Customer and seller flows.
- Responsive web layouts.
- Camera permission denial and fallback paths.
- Browser refresh and direct-route navigation.
- File download and sharing behavior where supported.

Automate what is reliable and document manual testing that cannot be performed in the current environment.

## 24. ERROR HANDLING AND OBSERVABILITY

Use consistent typed errors and meaningful user-facing messages.

- Do not expose SQL errors, internal secrets, stack traces, or privileged details to users.
- Log useful diagnostic information without sensitive personal or payment data.
- Distinguish network failures, validation errors, authorization errors, and unexpected failures.
- Make retryable operations explicit.
- Avoid duplicate submissions caused by rapid taps.
- Add appropriate loading and disabled states.
- Never silently convert a failed transaction into a success state.

Prepare a production error-reporting integration only when its service, configuration, and privacy requirements have been decided. Do not add fake monitoring or claim that monitoring is active without verification.

## 25. PERFORMANCE

- Avoid unnecessary rerenders.
- Use pagination or appropriate incremental loading for large product and transaction lists.
- Optimize images and assets.
- Avoid downloading entire tables for client-side filtering.
- Add database indexes based on real query patterns.
- Keep list items efficient.
- Avoid blocking the main UI thread with expensive processing.
- Test the app with realistic data volumes.
- Do not optimize prematurely at the expense of correctness.

## 26. SECURITY CHECKLIST

Before release, verify:

- RLS is enabled on client-accessible tables.
- Policies enforce user, shop, and staff boundaries.
- Privileged keys are absent from client bundles.
- Secrets are absent from Git history and build artifacts.
- User input is validated.
- Database constraints protect critical invariants.
- Sensitive mutations use trusted server-side operations.
- Sales and inventory operations are atomic and idempotent.
- Receipt access is properly restricted.
- Payment status cannot be set by an untrusted client.
- File uploads, if enabled, have appropriate authorization and limits.
- Logs do not leak secrets or sensitive personal data.
- Production configuration is distinct from test configuration.
- Dependency and build risks have been reviewed.

# PART IX — BUILD, DEPLOYMENT, AND RELEASE

## 27. ANDROID BUILDS

Configure EAS with distinct profiles for development, preview, and production as appropriate.

Provide an Android preview profile that can produce an installable APK for testing, and a production profile that produces an Android App Bundle suitable for the intended distribution channel.

For example, a preview build can be initiated with:

    eas build --platform android --profile preview

Ensure `eas.json` actually defines the requested profile and its distribution and build-type settings.

Do not assume that a command creates a valid APK without checking the profile, credentials, build result, and output.

Document how to download and install the generated APK on an Android device.

## 28. IOS BUILDS

Configure EAS for iOS builds with the necessary identifiers, credentials, and distribution settings.

Document requirements for Apple signing and the chosen distribution method. Make it clear which steps require the developer's Apple account or explicit authorization.

Do not invent Apple identifiers or claim the app is ready for App Store distribution when required signing or metadata is missing.

## 29. WEB BUILD AND HOSTING

Prepare a web deployment process using the selected Expo web export and a compatible hosting provider.

Document:

- The production export command.
- The generated output directory.
- Hosting configuration.
- Environment-variable configuration.
- SPA route fallback behavior when required.
- HTTPS and domain setup.
- Preview deployments.
- Production deployment.
- Rollback procedures.

A web deployment must not expose private records or privileged credentials. Apply the same backend authorization requirements to browser clients.

Do not assume that installing a native app automatically publishes the website. These are separate build and deployment targets.

## 30. RELEASE MANAGEMENT

Use semantic versioning where appropriate and maintain `CHANGELOG.md`.

For each release, record:

- Version.
- Included changes.
- Database migrations.
- Required environment changes.
- Known issues.
- Platform build identifiers where relevant.
- Deployment notes.
- Rollback or recovery instructions.

Do not deploy to production automatically until the workflow, credentials, environment protection, and release approval process are configured.

# PART X — HOW YOU MUST WORK WITH THE USER

## 31. INITIAL EXECUTION PROTOCOL

Begin by inspecting the current workspace and tooling. Do not start by generating an enormous collection of files without understanding the environment.

Then execute **Milestone 0 first**.

Provide a concise initial report that states:

- What already exists.
- Which relevant tools are available.
- Whether GitHub authentication is available.
- Whether the repository already exists.
- Any risks or conflicts found.
- What can be initialized automatically.
- What requires the user's explicit action.

After that report, proceed with safe, authorized work rather than waiting for unnecessary approval.

If GitHub authentication is unavailable, complete all local work possible and clearly identify the manual GitHub configuration still required.

Do not request credentials in chat. Guide the user to configure authentication through the appropriate official tool.

## 32. FILE CREATION AND VERIFICATION RULES

When you create or modify files:

1. Use actual files in the working repository.
2. Inspect the generated files for correctness.
3. Run available format, lint, typecheck, test, and build commands.
4. Fix errors introduced by your changes.
5. Verify Git status and inspect the diff.
6. Ensure no secrets or unintended generated files are staged.
7. Commit only when appropriate and permitted.
8. Push only to the verified intended repository and branch.
9. Record unresolved problems accurately.
10. Update documentation when configuration or behavior changes.

Never claim a test passed if it was not run. If a check cannot run because of missing dependencies, credentials, platform hardware, or external services, state the exact limitation.

## 33. DEFINITION OF DONE

A task is done only when:

- Its intended files and behavior exist.
- Its implementation follows the established architecture.
- It handles expected failures.
- It has appropriate tests.
- Relevant checks have been executed.
- Documentation is updated.
- The changes are scoped and reviewable.
- No new secrets or security regressions have been introduced.
- Any remaining limitations are clearly reported.

For each milestone, report:

1. **Implemented:** actual functionality and files.
2. **Verified:** commands run and their real results.
3. **GitHub:** repository or settings changes actually completed.
4. **Remaining:** unresolved tasks, external requirements, or blockers.
5. **Next milestone:** the logical next task.

## 34. FINAL INSTRUCTION

Start now with workspace inspection and **Milestone 0: GitHub repository initialization and governance**.

Prioritize a clean, secure, reproducible foundation. Then build Paninda incrementally as a shared Android, iOS, and web application.

Do not replace implementation with advice. Do not fabricate capabilities or completion. Do not sacrifice data integrity or security to move faster.

The final product should be polished enough to use, maintainable enough to extend, and structured well enough for a future team to collaborate on safely.