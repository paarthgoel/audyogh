# Audyogh

**Audyogh is a marketplace for industrial real estate in India: land, factory sheds, warehouses, industrial park plots and built-to-suit space.** Every listing shows a real price, sanctioned power, land-use (CLU) status and which details we have verified. Brokers are part of the platform. Each broker gets a shareable storefront, leads from that link are credited to them, and listings show social proof based on real interest counts.

- Product: [docs/PRD.md](docs/PRD.md)
- Market research: [docs/RESEARCH.md](docs/RESEARCH.md)
- Audit of the v1 code: [docs/AUDIT.md](docs/AUDIT.md)

## Repository layout

| Path | What it is | Status |
|---|---|---|
| `web/` | **v2**: Next.js 16 app (App Router, Cache Components, TypeScript, Tailwind v4). Pages, server actions and the data layer are all in this one app. | Prototype on branch `rebuild/v2` |
| `frontend/` | v1 Next.js 14 site | Legacy. Retire once v2 launches. |
| `backend/` | v1 Express + MongoDB API | Legacy. Has critical security problems; see the audit. |
| `vercel.json` | Deploys v1 as two Vercel services | Unchanged. Point it at `web/` when v2 launches. |

## Run the v2 prototype

```bash
cd web
npm install
npm run dev          # http://localhost:3000
```

With no database configured, the app runs on **demo data**: fictional parks, listings, brokers and leads, stored in `web/.data/store.json`. A banner on every page says the data is fictional. Delete that file to reset to the seed data.

Demo logins (password `audyogh-demo`):

| Email | Role |
|---|---|
| `ops@audyogh.demo` | Admin: review queue, verification levels, lead inbox |
| `rohan@audyogh.demo` | Broker with a storefront at `/b/sahyadri-realty` |
| `arvind@audyogh.demo` | Developer |

### What the prototype does

- **Search** with filters kept in the URL: cluster, property type, sale or lease, size, budget, kVA, pollution category, verification level and who posted it. List and map views (OpenStreetMap). When nothing matches, the page offers a requirement form instead of a dead end.
- **Listing pages**:
  - Price in ₹ lakh/crore, with comparable per-unit rates (₹/sq ft, ₹/acre, monthly rent).
  - Lease terms, industrial specs, land-use and title warnings, connectivity.
  - A verification checklist with dates.
  - The "I'm interested" button, an enquiry form and site-visit booking.
  - WhatsApp sharing, with a preview image showing price and specs.
  - Structured data for search engines.
- **Broker storefronts** at `/b/<handle>`:
  - The broker's profile, live inventory, real activity numbers and a map.
  - Every listing link carries `?ref=<handle>`, so enquiries and interest are credited to that broker.
- **Requirement desk**: "tell us what you need" form. Submissions land in the admin inbox.
- **List a property**: five-step form, then admin review. Brokers manage their inventory from the dashboard with "still available", "mark sold / let" and "relist".
- **Admin console**: approve or reject listings, set the verification level, and work the lead and requirement inbox.
- **Other pages**: compare (up to 4 listings, saved in the browser), cluster pages built for search engines (with median asking rents and land prices), park pages, sitemap and robots file.

### Environment (`web/.env.local`)

```
AUTH_SECRET=                 # required in production: long random string used to sign session cookies
NEXT_PUBLIC_SITE_URL=        # e.g. https://audyogh.com (for canonical URLs and preview images)
NEXT_PUBLIC_SUPPORT_WHATSAPP=
MONGODB_URI=                 # when set, demo mode is off (Mongo store still to be written; see the PRD delivery plan)
```

`npm start` refuses to run in production without `AUTH_SECRET`. For a local production run only, `AUDYOGH_ALLOW_DEV_SECRET=1` overrides that.

## Before v2 can launch

These are tracked in [docs/PRD.md](docs/PRD.md) §11:

1. **Rotate the leaked v1 secrets now.** The Google Maps key and the JWT `SECRET_KEY` are in the code, and the live v1 API exposes password hashes. Details are in [docs/AUDIT.md](docs/AUDIT.md).
2. **Replace the demo store** in `web/src/lib/store.ts` with a MongoDB implementation that keeps the same function signatures. Write a migration for v1's `Property` and `ResellProperty` records.
3. **Photo and document uploads** (Vercel Blob), phone OTP, WhatsApp Business notifications, and rate limiting backed by Redis.
4. **Switch `vercel.json` to deploy `web/`.**
