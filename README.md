# Audyogh

**Audyogh is a marketplace for industrial real estate in India: land, factory sheds, warehouses, industrial park plots and built-to-suit space.** It replaces our previous (v1) brand. Listings show sanctioned power, land-use (CLU) status and which details we have verified, and new listings must carry a price. Brokers are part of the platform. Each broker gets a shareable storefront, leads from that link are credited to them, and listings show social proof based on real interest counts.

- Product: [docs/PRD.md](docs/PRD.md)
- Market research: [docs/RESEARCH.md](docs/RESEARCH.md)
- Audit of the v1 code: [docs/AUDIT.md](docs/AUDIT.md)

## Repository layout

| Path | What it is | Status |
|---|---|---|
| `web/` | **v2**: Next.js 16 app (App Router, Cache Components, TypeScript, Tailwind v4). Pages, server actions and the data layer are all in this one app. | Prototype on branch `rebuild/v2` |
| `frontend/` | v1 Next.js 14 site | Legacy. Retire once v2 launches. |
| `backend/` | v1 Express + MongoDB API | Legacy. Has critical security problems; see the audit. |
| `vercel.json` | On `main`: deploys v1 as two Vercel services. On `rebuild/v2`: deploys `web/` only, for previews. | |

## Run the v2 prototype

```bash
cd web
npm install
npm run dev          # http://localhost:3000
```

The app starts with two kinds of data:

- **Real projects migrated from v1** (India only): about 950 industrial parks and 1,100 listings with the developer's description, FAQs, connectivity and our own photos, from `web/data/legacy-import.json`. They start **Unverified**, with no interest or view counts, and their prices show as "on request" (v1 prices were placeholders).
- **Demo data** (fictional parks, listings, brokers and leads) so the broker, admin and social-proof flows can be tried. It's off unless `AUDYOGH_DEMO=on` (local testing only), and a banner says so when on.

With no database configured, everything is kept in `web/.data/store.json`. Delete that file to start fresh.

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
MONGODB_URI=                 # use MongoDB instead of the local JSON store; imported projects are inserted on first start
MONGODB_DB=                  # optional, default "audyogh"
AUDYOGH_DEMO=                # "on" adds fictional demo data, banner and demo logins (local testing only)
```

`npm start` refuses to run in production without `AUTH_SECRET`. For a local production run only, `AUDYOGH_ALLOW_DEV_SECRET=1` overrides that.

## Migrating v1 data

Scripts in `web/scripts/migrate/`, run from `web/`. The old domain and brand name come from environment variables, so neither is written into this repo:

```bash
export LEGACY_SITE_URL=https://<old domain> LEGACY_BRAND=<old brand name>
node scripts/migrate/fetch.mjs        # export every project page → .data/legacy-raw.json (about 10 min)
node scripts/migrate/images.mjs       # copy each India project's own photos to Vercel Blob → data/legacy-images.json
node scripts/migrate/transform.mjs    # India only → data/legacy-import.json (parks + listings)
```

- `images.mjs` needs `BLOB_READ_WRITE_TOKEN`; run `vercel env pull` at the repo root first. Photos are resized to WebP, at most 1,600 px wide. Re-runs skip projects already copied.
- Only the project's own photos are used. Projects without one show the typed placeholder, never a stock photo.
- Vendor names and emails from the old admin are not imported. Missing coordinates fall back to the city average and the page says the location isn't pinned yet.
- The old brand name is rewritten to "Audyogh" in imported text and dropped where it was entered as the developer.
- With MongoDB, records are inserted once with `$setOnInsert`, so later edits in Audyogh are never overwritten. Records still tagged with the pre-rebrand source get their photos, text and developer refreshed once.

## Before v2 can launch

These are tracked in [docs/PRD.md](docs/PRD.md) §11:

1. **Rotate the leaked v1 secrets now.** The Google Maps key and the JWT `SECRET_KEY` are in the code, and the live v1 API exposes password hashes. Details are in [docs/AUDIT.md](docs/AUDIT.md).
2. **Connect the production MongoDB** (Atlas through the Vercel Marketplace) and set `MONGODB_URI`. The MongoDB backend is written and tested.
3. **Lister photo and document uploads** (Vercel Blob is set up), phone OTP, WhatsApp Business notifications, and rate limiting backed by Redis.
4. **Redirect old v1 URLs**: `<old domain>/<slug>` → `/listings/<slug>` (slugs were kept).
5. **Merge `rebuild/v2`**, which switches `vercel.json` to deploy `web/`.
