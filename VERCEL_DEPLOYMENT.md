# Deploying VSYK Chits

The public website and the browser portal ship as one Next.js deployment. The financial API remains in the VSYK_APP backend. Deploying the website alone does not update that API.

## Backend first

1. Verify the target Supabase project has the app schema, role policies, payment ledger and staff migration. Keep the service role, OTP credentials, signing secrets and payment keys on the backend.
2. Build and deploy VSYK_APP/Backend with its report-assets folder, the reports router and the private REPORT_SIGNATURE_BASE64 secret or a mounted private-reports/signature.png. The Dockerfile includes only the public artwork. See VSYK_APP/docs/PDF_EXPORTS.md.
3. Verify GET /api/health. A signed-out POST to /api/reports/member with JSON {"kind":"payments"} must return 401. A 404 means that build is missing the PDF endpoint.
4. Keep scheduled jobs on the existing designated backend worker only. Do not run a second production scheduler.

## Website

Select this repository root and the Next.js preset. Use Node 22, npm ci, and npm run build. Keep the default Next output. The build installs the separate portal lockfile, checks its TypeScript, exports the browser app under public/portal and builds the marketing pages and same-origin API handler. Do not configure static-only hosting.

| Variable | Purpose |
| --- | --- |
| EXPO_PUBLIC_SUPABASE_URL | Public Supabase URL for the same project as the API |
| EXPO_PUBLIC_SUPABASE_ANON_KEY | Supabase publishable or anonymous key, never a service key |
| VSYK_BACKEND_URL | Backend origin without trailing slash. Defaults to the app release host. Set at build and runtime. |
| EXPO_PUBLIC_ONLINE_PAYMENTS | Leave false to match the release app. Enable only with backend payments configured and tested. |
| EXPO_PUBLIC_SUPPORT_PHONE | Optional public support line. Otherwise the support page opens. |

The build also accepts NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from the hosting environment. Local portal settings go in portal/.env.local. Do not put private keys into client variables. Use separate non-production services for preview deployments.

## Release verification

Use designated test accounts for OTP, admin and staff. Check member access to a single ticket, failed cross-role access, cash and partial payments, receipts, both report scopes, auctions and sign-out in two tabs. Confirm English and Tamil text on a phone. Test online payment cancellation, recovery and backend verification in gateway test mode before enabling online payments. Verify the website and backend together before promoting.
