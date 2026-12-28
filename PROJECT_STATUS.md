# ParkingSpot | Current release status

20 December 2026 · Supabase edition
- Supabase project ParkingSpot, Mumbai ap-south-1. Project ref mulajtrwbbjvbetblcbk. Initial pricing quote USD 0/month. No paid upgrade authorized.
- Deployed the SQL migration and parking Edge Function version 3. React production build compiled. Static files are included, not publicly deployed.
- User chose an empty target. Hosted checks returned 0 profiles, 0 lots and 0 reservations. No source records, test users or passwords transferred. The previous database was never accessed.
- Auth health returned success. Missing and malformed bearer tokens returned 401 on the deployed API. Confirmed the booking exclusion constraint, Realtime publication and Storage bucket in hosted PostgreSQL.
- Checked all 21 private tables for RLS and zero direct authenticated SELECT grants. Security advisor reported 21 informational no-policy items in parking. These tables intentionally deny direct client access. This design relies on Edge authorization for all privileged SQL operations. Do not remove the checks or expose this schema.
- Isolated PostgreSQL tested with Auth/Storage stubs and the same business router. Checked signup role restriction, unauthorized resource access, facility creation, availability counts, simultaneous holds, server quote, payment retry, maintenance reassignment, pass rejection and checkout, reporting, review, capacity, service cancellation, adjacency, extensions, refunds, favorites and notifications.
- Six jsdom bundle checks passed for landing, login, register, owner, admin and commuter, using simulated sessions and API responses.
- Remaining validation: confirmed hosted user to Edge to database, two-device Realtime, image uploads, session refresh and redirects, visual browser QA, provider configuration and load testing. No first administrator created. The existence of routes is not evidence of complete live parity.
- Garage collection and Razorpay order verification implemented. Provider credentials absent. Refund initiation requires staff action. SpotAssist is rule-based. Recovery reassigns automatically when compatible, otherwise rejects the change. Hardware, live payment collection, billing for subscriptions, assistant model inference, user consent for recovery and commercial rollout are outside this migration.

## Operations checkpoint
Hosted counts verified empty for users, profiles, lots and reservations. No hosted QA users created. Local PostgreSQL passed signed payment fixtures, invalid signature, replay, late capture and refund handling. Chromium exercised garage creation, bay setup, vehicle registration, reservation and pay-at-garage pass generation. Scanned 27 signed-in routes at 390, 768 and 1366 pixels. This covers rendering and selected workflows only.
Pending acceptance includes every remaining control, real email recovery, storage permissions, multi-device updates, payment provider sandbox reconciliation and live operations. Do not claim production readiness yet.
See VERIFICATION.md for the test scope and remaining acceptance checks.

## Launch preparation
Build configuration, environment guards, Pages headers, read-only checks and pilot instructions included. No hosting account or public URL configured. Supabase Mumbai unchanged. Public registration, payment processing and launch remain gated by OPERATIONS.md.

## INCEPTRIX release
The current pass rechecks on reconnect, tab return and inventory signals. A failed check hides its code. The latest open session shows reassignment. The landing model rotates on demand. The existing Supabase backend and its data were left unchanged. The staging and live acceptance gates in OPERATIONS.md still apply.

## Local demo
Instant local signup and fresh sign-in passed for Owner and Commuter. Docker Desktop startup and full booking rehearsal remain unverified. See DEMO.md.

## Phase 3 • Visual release
Both static bundles compiled. Local demo startup remains separate from hosted deployment. Source comparison against ParkingSpot_Demo.zip verified unchanged protected areas including backend, migrations, services, hooks, authentication state, route definitions and dependencies. Frontend lint and six interface checks passed. See PARKINGSPOT_UI_CHANGELOG.md for visual coverage and limits. Rehearse Docker startup and all live provider workflows before presenting.

## December 21 • Driver edition
Hosted and local bundles compiled. A scoped colour rule in the public template and both outputs corrects operator revenue contrast. Demo WebP serving, release checks, six interface checks and Chromium driver scenarios passed. Public GPS tests used a simulated browser location and denied permission. Authenticated checks used isolated API responses. No changes to Supabase or account policies. No real directions, calendar alarms, real account payment or Docker rehearsal verified. See START-HERE.md.

## Verification build
See RELEASE_87.md and ACCEPTANCE_87.md. Supabase version 3 remains unchanged. PostgreSQL acceptance and browser driver checks use isolated records. External acceptance gates remain open.

## 28 December prototype
Public /demo separates fictional inventory from Supabase. Four sites share browser state across tabs. Test reservations cover one illustrative hour and remain until checkout, cancellation or reset. Camera comparison needs human review. See DEMO_REVIEW.md and ACCEPTANCE_87.md for scope.
