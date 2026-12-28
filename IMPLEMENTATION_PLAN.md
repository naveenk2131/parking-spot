# ParkingSpot | Current implementation plan

1. Completed the private schema, relationships, Auth profile creation, storage policy, change events and Edge routes.
2. Connected React to the hosted project. Removed the prior Express/Mongoose server from the release. No automatic seeding and no backfill by user choice.
3. Completed isolated PostgreSQL integration tests, compiled app smoke tests and hosted configuration/negative authentication checks.
4. Before a pilot, configure the final Auth site URL, register verified accounts, bootstrap a dedicated admin, and run the workflow in README.md. Test uploaded photo ownership and deletion, second-owner access, token refresh and logout, delivery across two sessions, offline reconnection and storage limits.
5. Before wider traffic, benchmark large lists and move remaining in-memory filtering, analytics and pagination into SQL. Set retention and cleanup for refresh signals, audit records and orphaned photos. Review rate limits, incident response, backups, load and real payment reconciliation before handling live funds.

6. Implemented garage settlement, gateway integration, password recovery screens, availability refresh safeguards and booking pagination.
7. Gate launch on verified test-mode payment and refund events, recovery redirects, account isolation, photo management and two-device notification delivery. Repeat degraded-network checks before the competition demo.
Keep checks/release.mjs in the release process and rerun the acceptance checklist in VERIFICATION.md before launch.
8. Complete staging acceptance and launch sign-off in OPERATIONS.md before public deployment. Verify cost and authorization for each external service.
9. Rehearse competition/ROUND_2.md in staging with two verified drivers and an owner. Confirm event eligibility for prior work before submitting.

## Demo checkpoint
Completed isolated auth build and sign-in regression. Next verify Docker startup and a two-profile reservation on the presentation laptop.

## Current checkpoint
Local regression fixes and 87-item register implemented. Remaining gates are listed in RELEASE_87.md.

## Public demo
Keep sample passes separate from real accounts. Validate camera false positives and collect consented hourly counts before testing the forecast accuracy. Complete external checks in ACCEPTANCE_87.md before launch.
