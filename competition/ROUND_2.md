# Four-minute live demonstration

## Before entering the room

Use staging only. Follow LAUNCH.md and confirm the visible domain and backend reference. Use separate browser profiles for an owner and two drivers. Have an administrator available separately. Verify email, vehicle registration, map loading and notifications. Record a rehearsal with synthetic data and no visible credentials for fallback. Keep the deck locally. Confirm the organiser permits prepared accounts and previous work.

Create one staffed garage with exactly three standard bays on the same floor, A12, A13 and A14. Make sure its schedule covers the next three hours. Use a two-hour visit starting near the opening of the demo. Book A13 for the second hour under the second driver, leaving A14 free. Reserve A12 before going on stage if the start time is close. Select pay at garage. Keep that pass open, privately note its original code and check the displayed amount. Never use real customer data.

## Stage directions and script

**0:00–0:40 • Product lead.** “Imagine arriving for a two-hour visit. Your reserved space has a leak. The next space is empty, but another driver needs it in an hour. Which space can the garage safely offer?” Show the time and price on the A12 pass.

**0:40–1:30 • Operator.** Open Parking Lots, choose the garage and floor, then select Maintenance for A12. “The owner reports the closure once. The system checks each affected visit before committing the change.” Show A13’s overlapping booking and the new assignment to A14.

**1:30–2:15 • Driver.** Show the changed bay, unchanged amount and new QR. Use Refresh pass if an event is delayed. “If we lose connectivity, the screen asks us to verify the pass again.” Demonstrate offline mode only if rehearsed. Reconnect and verify the new code. Do not describe a manual refresh as a live update.

**2:15–3:15 • Backend lead.** “I worked on the booking logic. Two drivers can see the same free space at once. PostgreSQL checks the bay and the full time interval when we save a booking. Only one overlapping request can succeed.” Once the start time has passed, enter the old code on Owner Bookings. Expect rejection. Enter the new one, show occupancy and verify that repeating it fails. The attendant enters the code manually. No camera or barrier is required.

**3:15–4:00 • Operations lead.** “We propose a commission on completed bookings. On a ₹100 visit at 12%, the operator keeps ₹88 before expenses. Our first pilot will track failed arrivals and time from gate to bay.” Show the actual amount due. Acknowledge collection only in an explicitly isolated test transaction. Confirm checkout releases A14. End with the pilot request.

## Failure paths and jury questions

- **No replacement available?** The transaction refuses the change. Staff must isolate any unsafe area and contact affected users. The application cannot physically close a gate or arrange a different garage.
- **Why can’t the next driver reuse the QR?** The transaction checks the current code, garage ownership, visit window and status. A stolen current code before entry remains a risk. Match the vehicle at the gate.
- **What does compatibility mean?** Same floor and bay type with availability throughout. Vehicle dimensions and a driver acceptance step remain open work.
- **How fast are updates?** Realtime signals trigger a fresh read. The pass also checks every 30 seconds while visible. Network failures can delay delivery.
- **How does the system handle a delayed payment?** A late capture goes to refund review. Staff initiate the provider refund. Test fixtures covered signatures and replay. No live funds were moved.
- **Network unavailable?** Label the rehearsal recording or local test as such. Run node checks/pass.cjs after installing dependencies. It uses simulated API responses. For database evidence run the isolated PostgreSQL suite described in README.md. Neither test demonstrates hosted connectivity.
- **Demo reset.** Use a new staging garage for another run or complete visits and restore inventory through the owner portal. Never reset a shared database. Log discrepancies rather than editing rows to make a demo succeed.
