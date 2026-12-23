# ParkingSpot launch guide

**Release status • staging candidate.** Mumbai is the existing target, project mulajtrwbbjvbetblcbk. The earlier deployment installed the migration and parking function version 3. Keep this project empty until the owner opens it. The compiled build connects to it and real interactions persist. Never publish the source ZIP. Deploy only the contents of build/.

## 1. Choose an environment

Use Node 24, npm and the committed lockfile. From the directory containing package.json run the following.

    npm ci
    node checks/config-test.cjs

Copy .env.example to .env.development.local for development. Enter the separate staging project's HTTPS URL and matching publishable key from Supabase Connect. Start with npm start and visit http://localhost:3000. The guard rejects the known Mumbai URL in development. Each project needs its own setup below. The UI expects a hosted Supabase URL, not a local emulator.

For a local release build copy the example to .env.production.local and enter the intended target's public pair. On a build server define those two variables directly. Remove stale shell overrides first. Never use database credentials, JWT secrets, service keys or provider secrets in React. The build embeds public values. Rebuild when switching targets.

    npm run release
    node --env-file=.env.production.local checks/hosted.mjs

The second command expects two anonymous read denials from the deployed function. It does not test a logged-in user. The current browser fixtures use the Mumbai session storage name. For another project adapt the storage key in checks/browser.mjs and checks/interface.cjs before running them. Use VERIFICATION.md for coverage.

## 2. Supabase setup

**Existing Mumbai project** • Run supabase/verify.sql in the SQL editor. Expect 21 tables, zero missing RLS, zero client access and four true flags. Check the deployed parking function version and source. Do not rerun the initial migration. If CLI history differs from deployed SQL, stop and compare schema, backup and history before any repair.

**New empty staging project** • Confirm the free quote and quota before creating anything. Enable email/password sign-in and email confirmation. Keep parking out of exposed API schemas. Use the Supabase CLI v2 command family below, with the staging ref substituted. If using a newer CLI confirm its target selection flags with --help first. Run from the project root. Authenticate in the provider flow and supply any database password only at the secure prompt.

    supabase login
    supabase link --project-ref STAGING_REF
    supabase migration list
    supabase db push --dry-run

Expect only 202612200001_parking.sql pending on a clean project. Verify the target again before applying.

    supabase db push
    supabase functions deploy parking --project-ref STAGING_REF

Run verify.sql and the hosted check above against staging. Confirm the garage-photos bucket is public for public facility imagery only. Check owner-scoped paths, JPEG/PNG/WebP 4 MiB limit and the parking_updates publication. The private tables deliberately have no direct client policies. The Edge handler checks Auth and ownership. Gateway JWT verification is disabled in config.toml because the function verifies users itself and the webhook uses signature verification. Never deploy a handler without those checks.

**Future releases** • Keep applied migrations immutable. Add forward migrations and use one deployer. Test on a restored copy, dry-run, take encrypted backups of database, Auth configuration and storage objects, and verify recovery. Require explicit authorization for destructive changes or charges. Prefer additive changes compatible with the previous application. Deploy database, function and frontend in that order. Never reset the hosted database.

## 3. Identity and first administrator

In Auth URL Configuration set Site URL to the exact HTTPS frontend origin. Allow that origin and its /reset-password path. On staging allow the corresponding localhost URLs as needed. Avoid wildcard production redirects. Configure custom SMTP with a verified sender domain and provider-required DNS records. Check quotas, rate limits, spam handling, confirmation and reset delivery to a non-team address. The default mailer is restricted.

Create a dedicated commuter account, verify its email and identity and leave it unused. In the restricted SQL editor replace only the UUID placeholder in supabase/first-admin.sql. Execute once with project owner authorization. Verify the audit entry, sign out and back in, confirm admin access and confirm an ordinary commuter is denied. Never share an administrator login. No administrator is pre-seeded.

## 4. Static hosting

Cloudflare Pages Free is the suggested pilot host. Select Workers & Pages, create a Pages project with Direct Upload, then upload the build directory contents with index.html at the root. Use a staging build first. No Node server or Pages Functions are needed. For Git integration instead, use the folder containing package.json as root, main as production branch, Node 24, npm run release as build command and build as output. Configure distinct production and preview variables. Disable previews if no staging backend exists. Set CI=true and GENERATE_SOURCEMAP=false. Never commit local environment files.

Pages uses an SPA fallback when no top-level 404.html exists. Retain public/_headers and do not add a root 404.html. Verify HTTPS, direct reload of /login and /reset-password, authenticated deep links, frame protection and immutable caching only for hashed assets. The supplied CSP restricts framing, object embeds and base URLs. It does not limit script origins. Test a stricter policy in report-only mode with maps and payment checkout before enforcing it.

## 5. Costs and service dependencies

| Item | Pilot approach | Decision before launch |
| --- | --- | --- |
| Pages | Free plan, up to 500 builds per month | Check current limits. Optional custom domain registration costs extra. |
| Supabase | Existing project quoted USD 0 per month | Review database, egress, function, realtime and storage usage. Free projects can pause. Budget for availability and backup requirements before making service commitments. |
| Email | Custom SMTP needed for external signup | Choose a verified sender. Domain and message delivery can cost money beyond free allowances. |
| Payment | Garage collection needs no integrated gateway. Razorpay test mode only until approved. | Standard advertised live rate is 2% plus GST per successful transaction with method-specific exceptions. Confirm merchant terms, onboarding and settlement before accepting money. |
| Map | Leaflet with public OSM tiles | Check attribution and tile policy. No bulk loading or offline prefetch. Arrange a suitable tile service before scaling and review its fees. |

No paid service is required to inspect this release locally. Never enable paid plans automatically. See README.md for optional checkout secrets and webhook events. Replace the Mumbai project reference in the webhook for staging. Use separate test and live credentials.

## Reference links

- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/configuration/serving-pages/
- https://supabase.com/pricing
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/deployment/database-migrations
- https://supabase.com/docs/guides/functions/deploy
- https://razorpay.com/pricing/
- https://operations.osmfoundation.org/policies/tiles/

Read OPERATIONS.md before activating public registration.
