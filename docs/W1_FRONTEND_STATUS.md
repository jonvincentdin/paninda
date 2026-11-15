# W1 frontend integration status

Updated: 2026-11-15 (Asia/Singapore)

## Result

W1 frontend integration is complete for the M3-M5 boundary. The React/Vite screens now consume the public Supabase browser client for identity, discovery, Saved Stores, seller memberships, inventory, audit history and actor-guarded seller commands. The product scanner sends a selected image only to the configured title-recognition endpoint and uses the returned title to search published offerings.

| Frontend area | Status | Live behavior |
| --- | --- | --- |
| Session lifecycle | Complete | Restores the PKCE session, observes Auth changes and signs out locally |
| Signup and sign-in | Code complete; hosted Auth switch pending approval | Creates an immediately usable session once the checked-in Auth configuration is applied; email verification remains available in customer or seller Settings |
| Customer and Seller accounts | Complete | Signup stores one immutable account type per email; sign-in rejects the wrong type, customer data is role-gated, and only Seller accounts can receive shop membership or invoke seller commands |
| Optional email verification | Database deployed; hosted Auth switch pending approval | Sends a non-signup magic link and records Paninda verification only after a recent email OTP/magic-link proof for the same account |
| Password recovery | Complete | Sends a real recovery email and updates the password from a valid recovery session |
| Profile | Complete | Reads and updates the signed-in user’s RLS-protected display name and shows the real account UUID |
| Public discovery | Complete | Loads only published, non-archived shops and their published offerings |
| Saved Stores | Complete | Reads and writes the signed-in customer’s own saved shop rows |
| Seller workspace | Complete | Loads only the signed-in member’s shops, role, inventory, team IDs and audit history |
| Seller mutations | Complete | Shop, catalog, listing, barcode, stock, membership and ownership actions use `seller_command` with actor binding and a fresh operation ID |
| Product photo search | Complete with external runtime | Upload/camera photos call the configured search-only recognizer, then query published offerings by returned title |
| Product reference-photo writes | Service boundary retained | The browser does not bypass the trusted feature-indexing service; upload controls stay unavailable until that service is deployed |
| M6 reservations/POS | Not started | Existing screens remain presentation fixtures and are outside W1 |

## Runtime behavior

- With `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, M3-M5 data is live and empty hosted tables render honest empty states.
- Without public Supabase configuration, the original local interface preview remains available for visual review.
- No service-role or secret key is read by browser code.
- The checked-in Supabase configuration disables native signup confirmation so a new account can sign in immediately. Applying that hosted Auth switch requires explicit approval; Paninda tracks its own `email_verified_at` value separately and does not present Supabase's auto-confirmed Auth timestamp as user verification.
- The Settings verification link cannot create an account, and the database accepts it only when the current JWT contains recent email proof matching the authenticated account.
- Customer and Seller are separate account types. A single Auth email maps to one type; someone who needs both must register a different email for the second account.
- Public discovery never marks a shop as seller-managed; membership data adds seller access only after RLS-authorized reads.
- Recognition remains search-only. It cannot create or prefill a product, change listing data or adjust stock.
- Cross-shop transfer is not persisted because the current M5 command contract has no transfer action; the live UI reports that boundary instead of simulating success.

## Verification

| Check | Result |
| --- | --- |
| ESLint | Pass |
| Node tests | 19 passing, including account-role separation, optional email-proof and frontend mapper boundaries |
| PostgreSQL migration/RLS tests | Pass |
| Production Vite build | Pass |
| Browser review | Role selection reviewed in desktop Edge; a CDP-emulated 390px viewport reported matching 390px document width with the form contained from 24px to 366px |

The PaddleClas runtime/model assets and a publicly hosted recognition endpoint remain deployment work. W1 does not claim measured real-product recognition accuracy or production availability.
