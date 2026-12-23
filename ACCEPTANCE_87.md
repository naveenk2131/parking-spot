# ParkingSpot | 87-feature acceptance register

Evidence applies to the named behavior only. Each feature is assigned one primary evidence class. No class certifies production readiness.

- DB — application router with local PostgreSQL and synthetic identities.
- Browser — compiled UI, intercepted HTTP requests routed to disposable PostgreSQL.
- Fixture — controlled responses, browser geolocation or gateway substitutes.
- Partial — some behavior verified, with a material gap.
- External — real service or device still required.

Coverage counts: External 7, DB 53, Partial 11, Fixture 8, Browser 8

| # | Feature | Evidence | Verified behavior or gap |
|---:|---|---|---|
| 1 | Registration|External|Role defaults tested through local signup trigger. Real confirmation link pending |
| 2 | Login|External|Form renders. Live verification, refresh and session recovery pending |
| 3 | Role access|DB|Cross-account and administrative denials |
| 4 | Password recovery|External|SMTP and reset redirect not verified |
| 5 | Profile|DB|Save and reread first name |
| 6 | Nearby search|DB|Distance zero and radius exclusion |
| 7 | Interactive map|Partial|Discovery screen opens. Real tiles and mobile GPS unverified |
| 8 | Search|DB|Query by unique facility name |
| 9 | Filters|DB|Radius, availability, maximum price, EV and accessibility exclusions |
| 10 | Live availability|Partial|State changes tested. Hosted cross-device latency pending |
| 11 | Stay comparison|Fixture|Sort, exclude full lots, recompute rates and verify link |
| 12 | Facility information|Browser|Lot and bay rendering. Actual uploaded images still external |
| 13 | Favourites|DB|Add, read, remove |
| 14 | Reviews|DB|Completed booking rating appears on lot |
| 15 | Vehicles|DB|CRUD, validation, isolation and selection |
| 16 | Advance booking|DB|Future reservation with valid dates |
| 17 | Multiple floors|Partial|Floor creation and links checked. Multi-floor navigation needs hands-on test |
| 18 | Garage preview|Browser|Rotation and reduced motion |
| 19 | Bay selection|Browser|Exact slot to checkout |
| 20 | Guaranteed spot|DB|Exclusive assigned bay with compatible replacement when available |
| 21 | Double booking|DB|Concurrent requests and adjacent windows |
| 22 | Price calculation|DB|Server overrides client total and applies premium rate |
| 23 | Temporary hold|DB|Expired holds free inventory and reject payment |
| 24 | Waitlist|DB|Join and reject duplicate |
| 25 | Waitlist alert|DB|Cancellation updates matching entry and notification |
| 26 | Online payment|External|Signed synthetic Razorpay cases only. Credentials and live callback pending |
| 27 | Pay at garage|DB|Confirm, settle and prevent missing collection |
| 28 | Digital pass|Browser|Pass displayed after reservation |
| 29 | QR generation|Partial|Pass displayed. Scan from a second device untested |
| 30 | Verification|DB|Correct code accepted. Stale, duplicate and wrong owner denied |
| 31 | Print pass|External|Browser print dialog and PDF output need physical-device review |
| 32 | Directions|External|Maps handoff needs connected device |
| 33 | Find my car|Fixture|Store, reload, edit and clear |
| 34 | GPS pin|Fixture|Synthetic position and permission denial |
| 35 | Indoor memory|Fixture|Landmark works without GPS |
| 36 | Walking navigation|Fixture|Walking destination URL validated. Outside route untested |
| 37 | Countdown|Partial|Return tool renders. Background and expiry timing on devices pending |
| 38 | Calendar|Fixture|Download and booked end verified. Import and alarm delivery external |
| 39 | Guest marker|Fixture|Save before authentication |
| 40 | SpotAssist|DB|Rule-based cancellation reply |
| 41 | Active visits|Partial|History page scan and active state. Full cross-device handoff pending |
| 42 | Booking history|Partial|List retrieval and screen scan. Long multi-page sessions pending |
| 43 | Extension|DB|Block conflict and accept free extension |
| 44 | Cancellation|DB|Future cancellation releases bay |
| 45 | Refund tracking|Fixture|Refund-required and synthetic processed status. Initiation is manual |
| 46 | Spot recovery|DB|Replacement on same floor, locked total and old pass invalidation |
| 47 | Notifications|DB|Unread count, records and mark read. Live delivery still pending |
| 48 | EV charging|DB|Fixed-rate reservation and completion. Hardware outside scope |
| 49 | Valet|DB|Receipt, parking, pickup and completion |
| 50 | Car wash|DB|Fixed-rate reservation and collection |
| 51 | Premium bay|DB|Premium slot reservation and surcharge |
| 52 | Capacity|DB|Concurrent overlap and back-to-back services |
| 53 | Service progress|DB|Sequential transitions checked. Dual-browser freshness pending |
| 54 | Service cancellation|DB|Eligible future service cancelled |
| 55 | Owner dashboard|Browser|Open dashboard and check data rendering |
| 56 | Facilities|Partial|Create and block unsafe deactivation. All edit paths not exercised |
| 57 | Photo uploads|External|Bucket checked. Live ownership and photo upload pending |
| 58 | Floor management|Browser|Create floor at garage |
| 59 | Slot management|DB|Create, list and set maintenance |
| 60 | Maintenance|DB|Reallocation when maintenance conflicts |
| 61 | Pricing configuration|DB|Garage rate and surcharge used in quote |
| 62 | Reservation management|Browser|Owner reservations screen with local records |
| 63 | Check-in|DB|Only valid authorized arrival accepted |
| 64 | Check-out|DB|Requires balance confirmation and releases slot |
| 65 | Occupancy|DB|Hold, confirmation, occupancy and release counts |
| 66 | Service configuration|DB|Creation, capacity and deletion guard. All editing controls not exercised |
| 67 | Owner notifications|DB|Booking notices accessible to owner |
| 68 | Revenue analytics|DB|Owner share on paid completed visit |
| 69 | Utilisation|DB|Occupancy state across reservation lifecycle |
| 70 | Pricing advice|DB|High-occupancy recommendation. No automatic price change |
| 71 | Revenue simulator|DB|Higher hypothetical rate produces positive difference |
| 72 | Insights|DB|Local owner analytics and insight response |
| 73 | Top slots|DB|Completed visit maps to slot number |
| 74 | No-show detection|DB|Operator-run check with controlled dates. Repeated run does not double count |
| 75 | Overstay detection|DB|Operator-run check before and after departure. No automatic fee |
| 76 | Cancellation analytics|Partial|Dashboard renders. Rate formulas need separate reconciliation |
| 77 | Commission|DB|Owner payout and 15 percent locked rate |
| 78 | Admin dashboard|DB|Platform totals and restricted access |
| 79 | User management|Partial|User screen and access control. Large-scale filtering pending |
| 80 | Owner monitoring|DB|Admin owners list |
| 81 | Account control|DB|Suspended account blocked, reactivated account restored |
| 82 | Facility monitoring|DB|Admin parking list |
| 83 | Booking monitoring|DB|Admin reservations and pass-code redaction |
| 84 | Payment monitoring|DB|Garage payment list. Provider reconciliation pending |
| 85 | Platform revenue|Partial|Aggregate dashboard queried. Full ledger reconciliation pending |
| 86 | Commission configuration|DB|Admin setting used on new booking |
| 87 | CSV export|Browser|Download report and verify platform revenue column |
