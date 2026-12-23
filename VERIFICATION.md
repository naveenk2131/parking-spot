# ParkingSpot verification • 20 December 2026

## Scope
The React release uses Supabase. No accounts were created and no business data was written in the hosted project. All write tests ran on isolated PostgreSQL with substitutes for Auth and Storage. The browser intercepted app requests and used the real router against local PostgreSQL. External assets, map tiles, email, provider calls and Realtime delivery were outside that browser check.

| Check | Evidence | Result |
| --- | --- | --- |
| Release compilation | React Scripts CI production build with source maps disabled | Passed |
| Static analysis | ESLint on src JS and JSX, Node syntax parsing on Edge modules | Passed |
| Type checking | No TypeScript sources or configured static type checker | Not run |
| Bundle smoke | Landing, login, registration and three role dashboards using synthetic sessions | 6 passed |
| Vehicle data | Create, read, edit, persist, soft delete, blank input and second account read/delete denial | Passed locally |
| Booking | Race for a bay, adjacent windows, quote, recovery, entry, exit, extension, cancellation | Passed locally |
| Operations | Premium capacity, review, favorites, notification records and revenue logic | Passed locally |
| Gateway | Synthetic order and capture responses, invalid signatures, retry, late capture, refund event | Passed with fixtures |
| Hosted access | HTTP 401 for unsigned webhook and unauthenticated booking and payment reads | Passed |
| Hosted database | 21 private tables with RLS, no anonymous CRUD or authenticated direct writes | Passed catalog checks |
| Frontend credentials | Common credential patterns and privileged JWT detection in client sources, public env files and output | No matches |
| Motion | Selected A13 with reduced motion, checked for running animations and activated rotation control | Passed on landing page |
| Performance | Local navigation load event at 420 ms in one intercepted run. Gzipped main JS 283,524 bytes and CSS 59,997 bytes via Node gzip | Local sample only |

Run node checks/release.mjs after compiling, then follow README.md for browser and PostgreSQL checks. The scanner cannot establish absence of every secret. Database metadata checks cannot establish correctness of every privileged route.

## Acceptance work before launch
1. In a separate staging project, test real email signup, reset, refresh, revocation, role changes and owner isolation.
2. Check cross-owner photo permissions and deletion, image failures, map directions and location denial.
3. Run owner and driver sessions side by side. Verify listing changes, notifications, cancellation and offline reconnect.
4. Use Razorpay test mode for authentic checkout, failure, capture, duplicate callback and refund reconciliation.
5. Test remaining controls, downloads, form edge cases and keyboard navigation. Inspect layouts visually on physical devices. Measure frame rates, network performance and concurrent load before estimating capacity.

## Final browser run
An earlier scan timed out while waiting for the main element on an admin screen. With explicit main visibility waits and a 20-second timeout, Chromium completed 8 commuter, 9 owner and 10 admin routes. No page exceptions, router errors, flagged loading text or document-level horizontal overflow were logged across widths 390, 768 and 1366 px. This is a rendering check, not a visual review of every element. The browser rejected an empty garage form and completed lot, floor, slot and vehicle creation, bay selection, garage checkout and digital pass display.

## Launch package recheck
Prior browser and database evidence above refers to the Operations release. No src or Edge code changed in this packaging phase. Lint and production compilation passed using the existing installed dependencies. The release scanner initially assumed old env filenames. It now discovers present frontend env files and passed separately after compilation. Dashboard smoke checks now wait for a heading instead of relying on a fixed initial delay. All six passed after that change. Seven build configuration cases passed. The hosted read-only SQL returned 21, 0, 0 and four true flags. Both anonymous API probes passed. No clean dependency installation, external hosting, fresh hosted migration, SMTP or gateway onboarding was attempted. Test deployed headers and deep links on staging.

## INCEPTRIX build
CI lint, compilation and credential-pattern checks passed after a hook cleanup correction. All six simulated screen tests passed after replacing a premature form assertion with a bounded readiness wait. Run node checks/pass.cjs for the additional compiled UI test covering reordered responses, a bay change, going offline, reconnecting, admission and cancellation. The disposable PostgreSQL suite passed including simultaneous booking, unchanged replacement price, new bay, old pass rejection and duplicate check-in denial. The runner used a local postgres module path. No live accounts or real money were used. Earlier 27-route Chromium checks were not rerun on this final build. No physical-device performance or full hosted end-to-end claim is made.

## Demo verification
Compiled React in jsdom with local Supabase Auth and PostgreSQL through request adapters and the parking router. Both roles registered with immediate sessions, rejected an incorrect password and signed in with a correct password from a fresh session to their respective dashboards. No hosted writes. Docker networking, Edge runtime and full interactive browser rehearsal remain untested.

## 87-feature verification release
See RELEASE_87.md for setup, isolation and limitations. The old browser sleep produced a premature loading result. A subsequent concurrent run timed out waiting for the owner dashboard. On a separate run with explicit content readiness and a 60-second timeout, the 8 commuter, 9 owner and 10 admin route scan completed including a CSV download assertion. See checks/verification-results.txt for selected success lines. No production sign-off is implied.
