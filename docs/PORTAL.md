# Browser portal

The Next.js marketing site retains the original public pages. Login opens a browser build derived from the Expo app. The website repository contains its own source snapshot in portal. Future mobile changes must be ported explicitly. Keep the two dependency trees separate because their React versions differ.

## Entry points

| Area | Browser path | Included workflows |
| --- | --- | --- |
| Sign in | /portal/login | Customer WhatsApp OTP, staff and administrator credentials, language switch, support |
| Member | /portal/member | Dashboard, KYC status, active chits, next payments, reminders |
| Chits | /portal/member/chits | Membership details, group discovery, joining and instalments |
| Auctions | /portal/member/member-auctions | Participation, bids, retraction, live status and history |
| History | /portal/member/wallet | All-group and per-ticket statements, receipts, PDF and CSV exports |
| Profile | /portal/member/profile | Personal details, nominees, foreclosure, privacy and account deletion |
| Admin | /portal/admin/dashboard | Portfolio, customer management, group creation, memberships and payments |
| Collections | /portal/admin/collections/followups | Assignments, staff logins, follow-ups and approvals |
| Auctions | /portal/admin/auctions | Schedules, live auction controls, winner, settlement and payout |
| Reporting | /portal/admin/reports | Weekly, monthly and all-time reports, expanded group exports |
| Administration | /portal/admin/settings | Deletion requests and management tools |
| Staff | /portal/staff | Assigned tasks and collection submissions |

Legacy /login, /app and /admin URLs redirect to these routes. Portal links can be reloaded directly. The public auction illustration remains separate from authenticated bidding.

## Browser differences

- The server checks the caller's bearer token and database role. Supabase queries still depend on row-level security. The website has no service role key.
- The customer and admin menus download PDF and CSV files in the browser. PDF generation and the MD signature remain in the backend.
- Booking an auction reminder also downloads an iCalendar event. The user imports it into a calendar. Changes or cancellations in the app do not update imported calendar events. Native push and vibration are unavailable in this build.
- Desktop uses a sidebar and small screens use the app tab bar. Date and time controls use the browser's local timezone. Report windows use IST. Telephone links need a compatible calling app.
- The checkout loads Razorpay's browser script only when enabled. Server-side orders, verification and recovery remain authoritative.

## Local verification

Run npm run build, then npm run start -- -H 127.0.0.1 -p 3130. Run node scripts/smoke.cjs with Chrome installed. Use PORT for a different test port. The suite intercepts account, payment and database calls. To compare the downloaded bytes with the generated reports, set PDF_FIXTURES to the directory containing transactions.pdf and collections.pdf. These fixtures stay outside this repository.

### Running with the adjacent VSYK_APP checkout

Use the configured backend environment and run the following in VSYK_APP/Backend.

```sh
npm run build
BIND_HOST=127.0.0.1 PORT=5134 ENABLE_SCHEDULER=false npm start
```

In VSYK_WEB with the public Supabase settings in portal/.env.local, run the following in another terminal.

```sh
export VSYK_BACKEND_URL=http://127.0.0.1:5134
npm ci
npm run build
npm start -- -H 127.0.0.1 -p 3130
```

Local hosting does not isolate the database. Use designated test services before trying operations that send messages, change financial records or place bids.

## Responsive workspace checks

The signed-in website uses `portal/components/workspaceStyles.ts` alongside the existing Expo screens. Keep layout changes in the web project. The payment roadmap uses the available panel width and the same status function as before. Its counts describe the entire schedule. The pagination count describes the filtered list.

Run `node scripts/smoke.cjs` from VSYK_WEB with the local website running. Chrome must be installed. Set `PDF_FIXTURES` to the directory containing collections.pdf and transactions.pdf for byte comparisons. The script intercepts service calls with test records and writes browser captures under /tmp.

When changing the layout, check these cases.

- Resize an active membership from desktop to phone width. A single group must fit without horizontal scrolling. Verify both English and Tamil.
- Check paid, partial, overdue and future months together. Expand and collapse a row, then check the stacked mobile layout.
- Switch between staff tasks and entries with reduced motion enabled.
- Keep the customer, staff and admin permission checks independent of any navigation styling.

## Admin navigation

Desktop users can open Find with Cmd+K or Ctrl+K. On narrow screens, Menu and Find open the same searchable list. Page names are available immediately. Customer search starts with two characters and uses the signed-in admin's existing permissions. Closing the menu releases the search results. The directory supports customer type filtering, a profile link and a separate Payments shortcut. The dashboard's New Customer shortcut opens a form without saving a record.

Test quick reopen with Escape followed by Ctrl+K. Check that a new query remains in the search box. Test the customer type selector and direct Payments link, and confirm that all group tabs remain reachable at phone widths.

## Login domains

The public site, including /login, only serves member OTP sign-in.
admin.vsykchits.in and staff.vsykchits.in use the same Vercel project.
Both internal roots restore the session for their origin or open that host's login.
Old role query strings do not select a form. Each origin has separate browser storage.
The proxy checks the login endpoint against the host. The API and database must
still enforce user permissions on every protected operation.

Before promoting, attach both internal domains to Production without redirects
and enter Vercel's exact CNAME targets in Spaceship for admin and staff.
Leave www, the apex, and all mail records unchanged. Confirm both domains have
valid HTTPS and no redirect to www. Keep the previous release available until
all three logins are verified.

For local verification, run the production server and use localhost,
admin.localhost and staff.localhost on the same port. From the web root run
`PORT=3130 node --test scripts/portal-hosts.test.mjs` and
`PORT=3130 node scripts/smoke.cjs`. The browser test uses fixture accounts and
intercepts authentication, database and API requests.
