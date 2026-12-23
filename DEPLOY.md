# Vercel and Supabase rollout

1. Rotate any credentials previously committed to Git and remove obsolete Express environment variables, including old REACT_APP_ values. Check automatic production deployments before merging.
2. In Vercel use repository root '.', Node 24, Create React App. Clear legacy frontend and backend service overrides. Set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_PUBLISHABLE_KEY for production. Use separate staging values for previews. Never expose privileged keys.
3. Follow LAUNCH.md for a fresh database. On the existing Mumbai project verify migrations first and skip applied SQL. Compare and back up the current parking function. After staging tests deploy the matching function from this checkout with the Supabase CLI using npx supabase functions deploy parking --project-ref YOUR_REF. Preserve the internal token checks. Configure optional payment secrets only in Supabase.
4. Configure Supabase Auth Site URL and exact reset-password redirects for each environment. Check CORS and verify a direct refresh of /register and /reset-password. Test both roles, reservation, QR admission, checkout, cancellation and photo upload in staging. Review ACCEPTANCE_87.md before production promotion.
5. Roll back by restoring the previous Vercel deployment and matching function version. Keep database backups separate.

For local builds run npm ci, set the public pair in .env.production.local and run npm run release. For the Docker demo run npm run demo:build before START-DEMO.cmd. ZIP launcher instructions elsewhere assume prebuilt files.
