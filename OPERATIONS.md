# Operating ParkingSpot

## First visit

**Owner** • Verify your email, open Parking Lots and add the garage. Enter the entrance coordinates, actual schedule, capacity and INR rates. Upload public photographs without readable plates, faces or private documents. Add a floor and uniquely numbered bays. Check the listing in a separate driver session. A capacity number alone creates no bays. Confirm maintenance changes against upcoming visits. If automatic reassignment fails, contact affected drivers before closing a bay.

**Commuter** • Confirm your email, sign in and add your car. Search for the destination and time window, confirm the entrance and rate, choose an exact bay and complete checkout before the hold expires. Use My Bookings to check status before retrying any payment. Show the current digital pass at the garage. Request an extension before expiry and wait for confirmation. If unavailable, the original end time still applies. Cancel eligible future visits from booking history. Use Forgot password for recovery.

**Gate operator** • Use an authorized owner session. Match the facility, vehicle and time before entering the pass code. Reject stale, mismatched and reused passes. Check the amount still due, collect it once and acknowledge receipt before checkout. Do not re-collect prepaid amounts. Confirm the bay is available again. Review service bookings separately and record payment on completion. During an outage pause new admissions that cannot be verified and follow the site's safety procedures for exits.

**Administrator** • Review account status, listings, commissions and payment exceptions. Verify identity and authorization before changing permissions or commission. Record the reason and review the audit trail. Reconcile paid amounts, garage collections, fees, commissions, owner balances and refunds against provider reports and physical receipts daily. Dashboard revenue does not prove funds have settled. Keep unresolved amounts out of payout decisions. Check refund_required and partial_refund_review manually. Match order and payment IDs, verify prior refunds and issue only the approved amount through Razorpay. Reconcile the signed event before closing the case.

## Release decision

- [ ] Engineering verifies a clean install and build, dependency review, staged migrations, isolation of a second owner, and recovery from encrypted backups.
- [ ] Operations verifies the published HTTPS origin, email confirmation and recovery, session expiry, photos, map attribution, mobile accessibility and two-device updates.
- [ ] A driver and owner exercise competing holds, checkout, QR rejection, extension conflict, maintenance, cancellation, check-in, exit and final ledger totals.
- [ ] Payments lead checks successful, cancelled, duplicated and late payments, full and partial refunds and provider reports in test mode. Keep online checkout unconfigured until signed off.
- [ ] Product owner approves location accuracy, inventory ownership, customer support contacts, privacy and retention practices, account deletion process, cancellation terms, taxes and dispute handling. Obtain appropriate local review.
- [ ] Record release ID, deployment URL, operator, timestamp, rollback target and test evidence. Have the project owner authorize public access and any paid services.

## Monitoring and incident handling

Check Supabase Auth, database, storage, Realtime and Edge logs after each deployment and daily during pilot. Track error rates, latency, rejected bookings, stale holds, failed notifications, webhook failures, mail bounces and free-tier consumption. Test alert delivery. Report booking conflict rates separately from server failures. Keep passwords, tokens, QR codes, registration numbers and payment details out of logs. Restrict dashboard access and enable MFA for provider accounts.

If reservations conflict or payments diverge, pause affected inventory and checkout, preserve redacted evidence and reconcile records before reopening. Hiding the frontend alone cannot block API traffic. Prepare a tested server-side maintenance procedure before launch. For suspected key exposure revoke and replace keys at the provider, update server secrets, review activity and retest. Rotate any previously shared development keys before reuse.

Retain the last working static build and matching Edge source privately. Restore the prior Pages deployment first when compatible, or redeploy the prior Edge function against a compatible schema. Use a reviewed forward repair for data changes. Never reset or blindly restore over live transactions. Practice a restore into an isolated target and reconcile bookings and provider payments before cutover. Define backup frequency, retention, outage targets and incident contacts with the pilot operator.
