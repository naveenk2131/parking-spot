# ParkingSpot • Phase 3
## Opening the release
The same React source produces two bundles. For a laptop presentation, extract the entire package and run START-DEMO.cmd with Node 24, npm and Docker Desktop running Linux containers. Wait for the ready message and use the printed registration address. Only this local mode automatically confirms new emails. Hosted deployment uses build/ with SPA fallback routing and existing Supabase settings. Neither bundle is intended to be opened with file://.

## Presentation changes
- Public landing and authentication share local Manrope typography, a photographic journey and a camera-controlled garage. Drag horizontally or use Rotate, then switch sample bays. The model illustrates selection and never reserves a bay.
- Commuter discovery prioritises uploaded photography. Missing images show a labelled example. The parking map separates available, selected, locked and unavailable bays using depth, shape, labels and icons. The pass retains a flat code.
- Owner and administrator layouts use role-specific overview art, consistent tabular figures, controls, menus, mobile navigation, table headings and status treatments. Existing forms and record views inherit these styles.
- Service listings use illustrative category photos. Public errors use system icons. Shared spinner exposes an accessible status. Reduced motion disables nonessential animation.
- Existing Bootstrap, SVG projection and Leaflet remain. No new runtime packages. Shared CSS in src/studio.css is loaded after existing product rules. No new routes, API calls, tables or sample records.

## Visual QA scope
Chromium 131 with local response fixtures and external traffic blocked. Each route was resized at 1366, 768 and 360 CSS pixels, with 850px height. Desktop and mobile first-view screenshots were captured for review, while tablet checks measured page overflow. This verifies layout under controlled data. No fixtures ship in the application.

- Public routes include home, login, registration, confirmation, recovery, reset, unauthorized and missing-page handling.
- Commuter routes include overview, discovery, garage detail, checkout, pass, history, services, vehicles, favourites, notifications and profile.
- Operator routes include overview, garage list and management, slots, bookings, premium services, occupancy, revenue, notifications and profile.
- Administration includes overview, users, owners, parking, bookings, payments, revenue, settings, notifications and profile.
- The dashboard redirect has no separate presentation. Role navigation and sign-in state are inherited. The initial fixtures lacked pagination, waitlist and top-slot fields. Those test responses were corrected independently of app code.
- Visual review identified uneven mobile metric alignment and insufficient contrast on dark ticket and checkout headings. Both were updated in the final CSS.

Unverified visually with real services: authenticated records on every protected screen, email delivery and reset links, map tile delivery, actual uploads, payment gateway, live QR scanning and cross-account realtime events. Service cards with a complete live catalogue, all modal states, long tables, physical-device GPU performance and assistive technology interactions require a separate rehearsal. No hosted data writes, Docker startup or public deployment in this phase.

All 39 page cases rendered across the test passes with no document-level horizontal overflow detected at the three widths. Chromium retests passed for corrected dashboard and record views, white payment and ticket headings, model rotation control, preview bay switching, reduced-motion CSS, perspective toggle, bay selection and disabled occupied bays. Shared layout testing does not cover every possible data state.

## December 21 • Park smarter
New white-and-green public shell, clipped photo hero and three photo navigation links. Portal changes include account menus, role banners, sidebar states, forms, discovery, compare results, tables and bay selection. The garage model remains available below the landing shortcuts. Smaller screens stack the photograph and copy for legibility.

Driver tools, limitations and first-run instructions are in START-HERE.md. See DRIVER_RESEARCH.md for product rationale. The demo server now accepts WebP files and the check in checks/demo.cjs verifies the image status and MIME type. No schema or Supabase service changes. The local preview at port 4173 uses the compiled hosted bundle, independent of the Docker demo at port 3000.
