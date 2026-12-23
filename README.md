# ParkingSpot | Launch candidate
See [DEPLOY.md](DEPLOY.md) for Git checkout and Vercel instructions.

Start with [LAUNCH.md](LAUNCH.md) for environment setup, database installation, hosting and costs. Read [OPERATIONS.md](OPERATIONS.md) for driver, owner and administrator workflows. See [VERIFICATION.md](VERIFICATION.md) for test limits.

Git checkouts require a build before using the launchers. Local development requires a separate staging project. Use the setup instructions below only after configuring staging.

## First visit
1. Sign up as an owner and confirm the email when required. Sign in and create a garage with a valid entrance pin, INR rate and capacity. Upload only public garage photos. Add a floor and numbered slots. Capacity by itself does not create bookable slots.
2. In another browser profile register a commuter, verify the email, add a car and search for your garage. Pick an available slot and a future time in India. Select pay at garage within ten minutes. Confirm the owner receives a notification.
3. At the scheduled time the operator enters the pass code from the QR screen, then checks out the car. Test cancellation with a different future visit. Record collection only after receiving payment.
4. For administration use a dedicated, verified commuter identity without trips. The project owner should verify its UUID in Authentication > Users and use supabase/first-admin.sql in the SQL editor once. Sign out and back in. Never share account passwords, tokens, database URLs or admin credentials.

## Backend
Verify the deployed parking function matches this commit before rollout. Do not reapply the initial migration on the connected project. supabase/functions/parking/index.js verifies bearer tokens via Supabase Auth before entering a transaction. Gateway verification is disabled specifically because the function performs verification itself for current Auth keys. Never remove that check. Server-managed environment variables SUPABASE_URL, SUPABASE_DB_URL and SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEYS stay in the Edge runtime. Only the project URL and sb_publishable_ key belong in React. The key is public by design.

The private parking schema uses UUID keys, JSONB attributes, generated foreign keys, range exclusion and RLS. The client receives no direct table grants there. Only the server transaction operates on these tables with privileged database access. Every route must check roles and resource ownership. Public parking_updates contains refresh signals only. Its RLS permits inventory signals and the recipient's own inbox signals. Refetch through the API after events. Storage uses garage-photos for public images only. Upload paths start with the authenticated owner UUID. No private evidence belongs in this bucket.

## API reference
All business routes are relative to /functions/v1/parking. Send the publishable key in apikey and the signed-in session in Authorization. Auth signup, login, logout and password changes use supabase-js directly.
- Accounts: GET auth/me, GET/PUT users/profile, GET users, PUT users/:id/status, GET users/favorites, PUT users/favorites/:id.
- Fleet: GET/POST vehicles, GET/PUT/DELETE vehicles/:id.
- Facilities: GET parking/my-lots, POST parking, GET/PUT parking/:id, PATCH parking/:id/deactivate, GET parking/:id/floors, POST parking/floors, PUT parking/floors/:id, GET parking/floors/:id/slots, POST parking/slots, PATCH parking/slots/:id.
- Discovery: GET search and search/:id. Submit ISO instants in startTime and endTime. Half-open booking intervals allow adjacent visits.
- Visits: POST bookings, GET bookings/my-bookings, bookings/owner-bookings and bookings/:id. POST bookings/:id/pay, extend, cancel and complete under the same ID. POST bookings/check-in.
- Extras: premium-services/all, lot/:id, owner/services, owner/bookings, owner/analytics, book, my-bookings, :id/availability, bookings/:id/cancel and owner/bookings/:id/status. Owners create via POST lot/:id and edit or retire via PUT/DELETE :id.
- Engagement: waitlist/join, waitlist/my-waitlist, reviews, reviews/lot/:id, notifications, notifications/read-all, notifications/:id/read, ai/ask.
- Operations: analytics/health, dashboard, insights, admin-dashboard, simulate-revenue and facility-specific occupancy, pricing-recommendation, no-shows, overstays. Admin resources include owners, parking, bookings and payments. PATCH admin/parking/:id/commission.

## Verification
See PROJECT_STATUS.md. After building, node checks/interface.cjs exercises the browser bundle with synthetic sessions. For PostgreSQL tests use a new, isolated local cluster with btree_gist installed, no user data, and a disposable database named parking_test. Install test dependencies in supabase/tests, set TEST_DATABASE_URL privately, then run node supabase/tests/local.mjs from the project root. The test creates stand-ins for hosted system schemas. Never run that fixture against Supabase. It is not a substitute for hosted email sign-in, photo upload or Realtime delivery testing.

## Operations release

Set the Auth site URL and allow the frontend origin with /reset-password in Supabase redirect URLs. Confirm recovery links on the actual site before inviting users.

Pay at garage confirms a reservation with an outstanding balance. At exit staff verify the amount received. Collect any extension balance separately at exit. Reconcile service bookings on completion.

For online parking checkout configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET in Supabase Edge Function secrets only. Start in test mode. Set payment.captured and refund.processed on https://mulajtrwbbjvbetblcbk.supabase.co/functions/v1/parking/provider-webhook with the same webhook secret. Verify captures and cancellations in the provider dashboard. For refund_required have staff check the payment ID and prior refunds, issue the full refund once through Razorpay and verify the signed event updates the ledger. Never treat a cancellation alone as proof of refund.

The provider webhook uses signature verification on the raw request body. Booking routes include POST bookings/:id/pay for pay at garage, POST bookings/:id/order and POST bookings/:id/verify-payment for online checkout.

## Browser regression

Use a disposable local parking_test database initialized by supabase/tests/local.mjs with TEST_DATABASE_URL. With a current build and postgres, @sparticuz/chromium 158.0.1 and playwright-core 1.66.1 installed locally, run node checks/browser.mjs from the project root on Linux. This adds test users and records locally. Review CHECK, overflow and error output. The browser intercepts HTTP and uses the local router. External tiles, real Auth, image storage and hosted event delivery require separate acceptance testing.

## INCEPTRIX 3.0
See competition/ROUND_1.md for the current abstract, competition/ROUND_2.md for the timed demonstration and competition/TECHNICAL.md for the engineering walkthrough. The updated presentation is available at https://chatgpt.com/space/page_9d7624ca238481919cd22dcd69f556a9 for the owner. Export before submitting. The project does not grant the jury access to private documents.
