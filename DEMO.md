# ParkingSpot demo • no email verification

Use one presentation laptop with Node.js 24, npm and Docker Desktop running in Linux container mode. Use a private network. No hosted account, SMTP password, database password or Razorpay key is required. Use synthetic details only. Anyone can claim an email in this isolated demo. Do not use customer data or reuse a personal password.

1. Extract the ZIP. On Windows double-click START-DEMO.cmd. On other systems run npm run demo from the folder containing package.json. The compiled demo is included. The first run downloads Supabase CLI v2 and container images, so start while online well before presenting.
2. Wait for Demo ready. Open http://127.0.0.1:3000/register on that laptop. If an earlier build is open on localhost, close it first.
3. Choose Parking Owner and use a test email such as owner01@example.org and a unique password of at least eight characters. Register. The owner dashboard should open immediately. Create a garage, floor and numbered bays.
4. In a second browser profile open the same registration URL. Choose Commuter and use driver01@example.org with another unique password. Add a car and reserve a bay. Choose Pay at garage to avoid a payment provider.
5. For later visits use http://127.0.0.1:3000/login. Use the same email and password you registered locally. The account determines the dashboard. One email has one role. Two tabs in the same browser profile share a session.
6. Ctrl+C stops the frontend. Use STOP-DEMO.cmd or npm run demo:stop to stop local Supabase. Local records normally persist across stops. For a new rehearsal use new test emails.

If you see an email confirmation request, check the address and use the demo launcher. The hosted build remains separate. The launcher refuses a hosted API or a local server that requires confirmation. Resolve port conflicts and ensure Docker is ready. Do not push demo/config.toml to a public project. The demo copies only functions and migrations into .demo-local under a distinct project ID. Never run a production database reset.

To rebuild demo-build after source changes, run npm ci and npm run demo:build. The preview requires the demo server to provide the local public key. Do not open index.html directly. Browser geolocation, maps and external media may require internet access. This configuration does not publish a public web address.
