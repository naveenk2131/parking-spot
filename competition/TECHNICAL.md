# Engineering walkthrough

## What changed since the original report
The report describes a MERN project with duplicated source trees, simulated payment and schema-only extensions. The current runtime uses one React client, Supabase Auth, Storage, Realtime, a JavaScript Edge Function and PostgreSQL. We started the new database empty by choice. No historical accounts or payment records were imported. The old completion percentage is not a score for this build.

## A transaction worth showing

1. Open supabase/functions/parking/router.js at the booking handler. The server derives user identity from the session and checks the car, garage, schedule and bay. The quote comes from the server.
2. Open supabase/migrations/202612200001_parking.sql at one_bay. The database compares ranges that include arrival and exclude departure. A visit ending at 11 am can share a bay with one beginning at 11 am. A visit beginning at 10:59 am conflicts.
3. Show the maintenance handler. Candidates must have the original type and floor and be available for the complete visit. The server rotates the code and writes a notification. An exception rolls back the operation, including earlier reassignments in the same transaction.
4. Show BookingSuccessPage.js. Only the latest response can update the current pass. A network failure hides the code. The server checks the latest code and time again under lock at the gate.
5. Show supabase/tests/flow.mjs and checks/pass.cjs. The first tests real PostgreSQL with local identity fixtures. The second tests the compiled React UI with delayed and reordered responses.

## Claims to keep precise
Occupancy tracks operator actions. SpotAssist is rule-based. Staff initiate provider refunds. Physical barriers, live paid subscriptions, sensor-based vacancy and driver consent before reassignment remain future work. No measured emissions savings or market adoption figures are available. Garage-level locking simplifies coordination but can limit throughput. Measure wait time under concurrent arrivals before changing the lock scope.
