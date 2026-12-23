# ParkingSpot | Verification build

Read ACCEPTANCE_87.md for the evidence and limits for each feature. This is a local release candidate. No hosted deployment, schema migration, test account, new charge or hosted record change was made.

## Which launcher to use
- To rehearse the updated backend, start Docker Desktop in Linux mode and use START-DEMO.cmd with Node 24 installed. If the older local stack is running, stop it with STOP-DEMO.cmd first. Wait for Demo ready. Use one browser profile per role and dummy credentials only. See DEMO.md. Local auto-confirm is intentionally isolated.
- To open the prebuilt web client without Docker, use OPEN-PARKINGSPOT.cmd. This mode contacts the hosted project, still on parking function version 3. It does not install the server fixes. The UI uses the existing account policy.
- For a later hosted rollout, review the changes in supabase/functions/parking/router.js and stats.js together. Deploy the full parking function with its existing internal Auth verification. Do not rerun the initial migration. No new table is required. Validate staging before replacing the live function.

## Changes
- Use licensePlate and make in vehicle choices and parkingSlot in history. Do not reset the car when changing a reservation time. Revalidate the selected bay after refresh.
- Allow active visitors to reopen their checked-in pass and see their saved return marker. Waitlist entries now link to the relevant garage.
- Refresh service status for both parties, surface failed updates, and keep stale occupancy responses from replacing newer facility results.
- Subtract current reservations and unexpired holds from operator availability. Occupancy counts describe the current instant. Search also checks the requested interval and opening hours.
- Check peak concurrent service bookings instead of counting every intersecting booking together. Prevent service deletion and garage deactivation with outstanding service visits. Ignore expired holds in the vehicle and garage retirement paths.
- Keep reusable admission codes out of admin monitoring responses. Serialize favourite changes. Limit waitlist writes to commuter accounts.

## Reproducing evidence
Use Node 24. Run npm ci then npm run lint, npm run build and npm run demo:build with the appropriate public client configuration. See README.md for environment setup. Run node checks/interface.cjs, node checks/pass.cjs, node checks/config-test.cjs, node checks/demo.cjs and node checks/release.mjs separately. For driver fixtures run node preview.cjs and python checks/driver.py with Playwright available. Set CHROMIUM_PATH if necessary.

The local PostgreSQL checks require the disposable parking_test database only. Never run them against hosted data. Use the instructions in README.md and install postgres from supabase/tests/package.json. The runner loads flow.mjs and acceptance.mjs. It creates test records and uses simulated storage and signup tables. Tests here ran with PostgreSQL 16.4, postgres 3.4.7 and Chromium 131 with Playwright Core 1.49.1. The test harness used a temporary module directory and local executable path. The browser driver supplies a test session and sends intercepted application requests to the real router on local PostgreSQL. This bypasses hosted Auth, Edge HTTP transport and third-party providers. The integrated browser test includes registration form-independent lot creation, floor, bay, two vehicles, changed duration, checkout, pass and role navigation. The owner and admin accounts in tests are isolated fixtures.

## Hosted checks and outstanding gates
Read-only queries confirmed 21 private tables with RLS enabled, no direct client CRUD, the reservation exclusion constraint, signup trigger, update publication and configured photo bucket. Both anonymous booking and payment reads returned 401. The project advisor warns that leaked password protection is disabled. Review the available plan before enabling it. The private tables intentionally have no direct client policies. Only the server accesses those records.

No real email link, Razorpay order or refund, photo upload, live cross-device subscription, calendar alarm delivery, map guidance, physical QR scan, printer, Docker Desktop or Windows launcher was tested in this pass. Use secure provider settings, never commit keys. A pass can be verified by entering its code. Camera scanning and barrier automation are not included. SpotAssist uses rules. Payment credentials and external services are not simulated in the released app.
