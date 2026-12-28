# ParkingSpot prototype review
28 December 2026

Open https://parkingspot-inceptrix.vercel.app/demo in two tabs of one browser profile. Use Reset demo to restore 48 sample bays. Choose Owner on the second tab. Reserve A01 on the first tab. Check in and check out on the second. Close the bay and confirm the driver sees it as closed. This is a shared demonstration identity. There are no real charges, authentication or automatic expiry in the sandbox.

The main signed-in application uses Supabase. Separate local PostgreSQL tests exercised the application router, identity fixtures, concurrent reservations, entry, checkout, refunds with simulated signatures, waitlists, role isolation and service capacity. Compiled browser tests used intercepted requests backed by that database. They scanned 8 commuter, 9 owner and 10 admin routes. No hosted QA records were inserted.

The 87 rows in ACCEPTANCE_87.md retain their evidence categories. 53 database, 8 browser, 8 fixture, 11 partial, 7 external. A page scan does not certify every control. Real email, payments, physical QR and print, uploads, directions and cross-device refresh need validation. The deployed Supabase function has not been replaced during this update.

The public planner at /event estimates capacity. Start with 180 expected cars, close the office and inspect the 40-car shortfall. This does not reserve inventory.

The /demo forecast accepts hourly CSV observations with columns hour,occupied. Hours are 0–23 IST and counts are 0–12. Use at least five rows. Default readings are synthetic. No field accuracy is claimed. The impact calculator multiplies trips by avoided kilometres, divides by km/L and multiplies by an editable emissions factor. This is an estimate.

For an open bay in Owner view, point the camera at a stationary empty space, save a baseline and compare after an arrival. A 22% changed-pixel threshold flags possible occupancy for manual review. Lighting, shadows and movement affect results. No images are uploaded. Browser testing used a controlled stream, not a physical parking site.
