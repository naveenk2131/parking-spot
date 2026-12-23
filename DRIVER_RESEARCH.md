# ParkingSpot • Driver research and product decisions

| Evidence reviewed | Decision |
|---|---|
| [Google Maps Help](https://support.google.com/maps/answer/7257797?co=GENIE.Platform%3DAndroid&hl=en-EN) documents saved parking, level notes and remaining time. | Offer a no-account landmark tool with optional GPS, usable where a floor is more useful than a coordinate. |
| [JustPark](https://www.justpark.com/how-it-works) keeps access information alongside reservations. | Keep a separate return note on the existing verified digital pass, away from the QR payload. |
| [SpotHero](https://blog.spothero.com/change-spothero-reservation-times) foregrounds the exit time on the pass. | Use the actual reservation end for calendar export. A reminder does not extend a reservation. |
| [Park+ in Coimbatore](https://parkplus.io/p/parking-in-coimbatore) illustrates local parking discovery and booking. | Show rupee estimates for the whole intended stay, using the live search response. Exclude full garages and entries without numeric rates. Tie-break equal prices by open space count. |
| [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) and [browser geolocation](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation) | Use a keyless walking URL, request a single position on demand and surface uncertainty. Never require GPS. |
| [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545) | Generate a calendar event with a relative display alarm, excluding notes, coordinates, identifiers and entry codes. |

These are adaptations of established patterns. No exclusivity, guaranteed savings or timer reliability claims. A pilot should measure elapsed time from leaving a venue to reaching the car, the percentage of drivers who retrieve their marker and estimate-to-checkout price differences. No user tracking was added.
