# VSYK Chits website

The public Next.js website includes the member, staff and administrator portal. See [portal routes and browser behavior](docs/PORTAL.md) and [deployment settings](VERCEL_DEPLOYMENT.md).

## Local setup

Use Node 22 and npm. Set the public Supabase values in portal/.env.local as described in the deployment guide. Set VSYK_BACKEND_URL in the shell to use a local API. The default points at the release backend. The portal connects to real data unless you configure test services.

```sh
npm ci
npm run dev
```

The dev command builds the portal first. After changes under portal, run npm run portal and reload. For production use npm run build and npm start. The build generates public/portal automatically.

## Design system

Colors, typography, spacing, shadows, and radii were extracted directly from the mobile app source (`/Users/kirankishorev/Downloads/_VSYK/_VSYK/Frontend/lib/constants.ts` and `tailwind.config.js`). Highlights:

| Token | Value | Use |
|---|---|---|
| `brand.500` | `#01789E` | Primary deep teal-navy |
| `teal.500` | `#10D7CD` | Vibrant secondary |
| `accent.glow` | `#54FAEF` | Cyan glow accent |
| Gradient | `#008B9C → #00D1C1` | Signature brand gradient |
| `ink.DEFAULT` | `#0B1C30` | Body text |
| `surface.alt` | `#F8FAFC` | Page background |

Display font: **Space Grotesk**. Body font: **Inter**. Shadows use a custom blue-tinted premium shadow set identical to the mobile app's `Shadows.blueTint`.

## Project structure

- app/(marketing) holds the public home, about, how-it-works, why-chit-funds, auctions and contact pages.
- components holds the marketing layouts and animations.
- portal/app holds the Expo Router screens, with web-specific components in portal/components.
- app/vsyk-api forwards same-origin JSON requests to the Express backend.
- scripts contains the browser build and Chrome checks.
