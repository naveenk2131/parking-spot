# ParkingSpot | Current technical decisions

- One backend. React calls Supabase Auth, Edge, Realtime and Storage. The previous runtime is absent. Postgres.js runs within the Edge Function. Axios preserves existing React response contracts.
- The client sends an access token. The function calls the Auth user endpoint for every protected request, requires a confirmed non-anonymous identity and reads current permissions from the private profile. Public registration only creates a commuter or owner. The signup trigger never promotes admin from metadata.
- RLS is deny-by-default on private business tables. Access goes through server SQL with explicit scope checks. SQL identifiers are chosen by server routes, values are bound. Public change rows hold only refresh metadata, never receipts or plates. Own inbox rows and shared inventory notifications trigger scoped reads, with legacy timers for fallback.
- Existing camelCase attributes live in JSONB with generated foreign keys. Relational constraints cover garage, floor and bay identity. The blocking range uses [start,end). Per-facility transaction locks protect mutation order. Expired holds are ignored on discovery and retired on the next relevant mutation. A release without checkout cannot make a physically occupied bay safe.
- Rates are validated server-side. The booking quote uses paise rounding. Payment secrets stay in the Edge runtime. Prices locked at booking are preserved on extension. Operating schedules use India local time.
- Only the URL and publishable key are shipped. The Edge runtime owns database credentials. The public photo bucket must never contain identity or financial documents. The production build uses system fonts and the prior interactive SVG garage preview.

- Keep arrival directions and extension availability close to the pass. Compare the driver journey at https://www.justpark.com/how-it-works. Pair this with compatible bay recovery and recorded balance collection for the operator.
- Use server orders, signature checks and provider capture validation. Handle late captures through refund review to avoid issuing a conflicting pass. References https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/ and https://razorpay.com/docs/webhooks/validate-test/
- Keep browser test writes isolated in disposable PostgreSQL and exercise the application router through intercepted requests. Hosted checks remain read-only.
- Use static Cloudflare Pages delivery with a separate hosted staging project. Keep public project selection at build time and payment credentials exclusively on the server. The included frontend targets Mumbai.

## Pass and motion
Only the newest pass request may update the screen. An offline event invalidates in-flight responses. Reassignment history on the screen is session-local. A freshly opened pass shows the current bay. Printed copies can become stale and the server must check the code. The SVG deck projects 3D coordinates and animates only during a 360 ms user-triggered turn. Reduced-motion users get the final angle immediately.

## Demo isolation
Only the loopback demo uses automatic email confirmation. The launcher checks Auth settings and the protected API before serving the UI. Hosted Auth remains unchanged.

## Availability and capacity
Current physical occupancy and interval availability are separate measurements. Operator counts use current holds and confirmed windows. Service booking limits use peak concurrent sessions with departures ordered before arrivals at the same instant.

## Demo boundary
The sandbox uses origin-local state and Web Locks where available. It cannot issue a valid admission pass. The camera compares two downsampled frames locally. A weighted five-neighbour regression uses circular hour distance. Neither model changes production inventory.
