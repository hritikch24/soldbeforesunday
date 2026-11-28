# Sold Before Sunday

Custom homepage and landing-page sprints: first three confirmed projects $500 USD each; then $750 USD at https://www.soldbeforesunday.com.
KraftAI remains the broader-project brand. This repository replaces the former property-introduction website; the prior tracked source is preserved on archive/property-site-2026-11-28 and in Git history. No customer database rows were removed or migrated.

## Experience

- Server-rendered sales page with a switchable preview of five actual demo pages, readable editorial typography, visible email/WhatsApp contacts and reduced-motion support. The old continuously rendered hero sculpture was replaced with a useful design preview.
- Five original fictional demos: /demos/sora (hospitality), /demos/form (product), /demos/cedar (interiors), /demos/field (advisory), /demos/folio (creative). Their downloads are browser-local. No reservations, orders or charges occur.
- Actual weekly Sunday 23:59 UTC intake, shared between /api/intake and /api/brief. Later briefs receive the following intake; refreshing does not reset the cut-off.
- A brief is an enquiry. Scope, capacity, content, payment terms and delivery date must be agreed before payment. No automated checkout, revenue or customer-result claims.
- Broader work links to kraftai.in.

## Brief delivery

/api/brief validates bounded inputs, same-origin submissions, permission and a honeypot. It stores type launch-brief in the existing Lead table and attempts a private Telegram notification. It returns a receipt only if at least one path succeeds. Retry IDs avoid duplicate database records and repeat notifications for already stored briefs. Request text remains in the form on failure. Current-page UTM source/medium/campaign/content are included with the brief. Email and WhatsApp alternatives open user-controlled drafts to the monitored support@burgeonus.com inbox and approved US +1 773 870 8925 line. They never automatically send. The .com currently has no MX, so its former support address is not used.

Existing /admin and /metrics remain, with launch-brief filtering. Historical property records stay in the database. /api/lead returns 410, and retired property pages return 404. Sitemap, metadata and share image now describe the sprint service.

Runtime configuration: DATABASE_URL, or TELEGRAM_BOT_TOKEN plus TELEGRAM_CHAT_ID, must work for enquiries. Administration uses a server-only ADMIN_KEY when configured. Otherwise a stable admin key is derived with HMAC-SHA256 from the private server DATABASE_URL and the owner public-key identifier. Routes fail closed if neither server secret exists. The formerly embedded public-source key was removed. No admin secret is committed or sent to client bundles. Metrics requests use the Authorization header instead of placing the key in URLs. GROQ_API_KEY is no longer used. Optional NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_GOOGLE_ADS_ID and NEXT_PUBLIC_ADS_LEAD_LABEL tags wait for consent. The former hardcoded property advertising ID is no longer enabled by default. New-purpose consent uses v2.

## Development and checks

npm run dev
npm run build
node --experimental-strip-types --test tests/*.test.mjs

Node 22.18+ is needed for direct TypeScript test imports. Browser QA covers desktop/mobile layouts, receipt failure/retry, UTM capture, downloads, clipboard, modal focus, demo selections and audio start/stop. Use dummy contacts and disable delivery credentials for local submission tests. Test production with owner-controlled data only; a synthetic QA brief is not a commercial lead.

## Deployment

The existing GitHub main branch is connected to the Vercel project swifthomeoffers. Verify the GitHub deployment and public domain after pushing. The optional Sunday Studio concept under demos/ is a separate Site, not the production application. The root deployment needs the Next.js server because briefs and intake assignment are server-backed.

## Marketing

Positioning: .agents/product-marketing.md. Marketing operations live in ../marketing. The cut-off is real intake assignment, not an expiring discount or a guaranteed slot. Start with a demo interaction in reels and link to the corresponding page. Measure received briefs, agreed scopes and collected invoices separately from visits, taps and downloads.

## Private owner access

The owning Vercel browser profile blocked automation, so owner recovery is available without changing hosting credentials. The deployed source contains only a 3072-bit RSA public key. /api/owner-access returns an RSA-OAEP-SHA256 encrypted envelope, never the plaintext admin key. The endpoint does not accept a caller-supplied public key. Only the matching private key on the owner's Mac can decrypt it.

Run `node scripts/recover-owner-key.mjs` locally. It checks the deployment public-key identifier, decrypts locally and writes ~/Downloads/SoldBeforeSunday-admin-key.txt with permissions 0600. Paste that file's content into /metrics. The recovery private key is at ~/.config/soldbeforesunday/owner-recovery-private.pem (0600, parent 0700); it is not in this repository or on Vercel. Keep an owner-controlled backup of that private file.

A configured ADMIN_KEY overrides the derived fallback. Changing the database credential or owner public key rotates the fallback key; rerun recovery afterwards. If the recovery private key is lost, the repository owner can install a new public key through the normal source/deploy workflow, or configure a new ADMIN_KEY in Vercel. Recovery ciphertext alone grants no access to metrics or lead data.

## Founding-client availability

The first three confirmed bookings are $500, then the standard rate is $750. The counter never resets weekly. Live availability is server-rendered and refreshed through /api/intake. If database availability cannot be verified, no slot count is claimed. Choose from five existing demo directions; the deliverable is one customised homepage or landing page, not five bespoke builds.

In /metrics, mark a real confirmed project sold and explicitly confirm the agreed price. /admin provides the same action. Booking writes use a PostgreSQL advisory transaction lock and permanent server-owned foundingBooking receipts in Lead.details. Concurrent confirmations cannot allocate more than three $500 bookings. Changing a status does not replenish the offer. A brief alone does not reserve capacity. No schema migration is required; existing data and private admin access are preserved.

Weekly production capacity is capped at 10 confirmed bookings per Sunday intake. This is independent of the three permanent founding-price places. Both counts derive from confirmed receipts; no claim that seven places are booked or that bookings are filling fast is made without evidence. Owner status updates enforce the cap inside the same advisory-locked booking transaction. The public enquiry form remains open to discuss later availability; no enquiry is itself a booking.

Use /launch for new social campaigns. It serves the same live offer with its own Open Graph URL and image to avoid the retired property homepage card cached by third-party networks. Root metadata is also current; third-party cached root cards cannot be forcibly purged through this application.
