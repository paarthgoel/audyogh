# Audyogh: project guide

Audyogh is an industrial real-estate marketplace for India. Start with [README.md](README.md), then read [docs/PRD.md](docs/PRD.md) for product decisions.

## Where the work happens

- **All new work goes in `web/`.** It is a Next.js 16 app that uses Cache Components and Partial Prefetching.
- `frontend/` and `backend/` are legacy v1. Don't extend them. Security fixes for the live v1 site are the only exception.
- This Next.js version has breaking changes. Check `web/node_modules/next/dist/docs/` before using an API from memory (see `web/AGENTS.md`).

## Commands (run in `web/`)

- `npm run dev` / `npm run build` / `npm start`
- `npx tsc --noEmit` and `npx eslint src`. Both must pass. Run `npx next typegen` first if the `PageProps` types are missing.
- Reset demo data: `rm -rf .data`

## Architecture

- **Data**
  - `src/lib/store.ts` is the only data-access module pages use. It picks a backend in `src/lib/repo/`: MongoDB when `MONGODB_URI` is set, otherwise memory with a JSON file in `.data/`.
  - Every read calls `await connection()`, so pages always show live data.
  - Starting data comes from `src/lib/initial-data.ts`: real projects migrated from the v1 site (`data/legacy-import.json`, read from disk) plus fictional demo data only when `AUDYOGH_DEMO=on` (off by default and in every Vercel environment). Bump `DATA_VERSION` when it changes so local stores rebuild.
  - List queries leave out `description` and `faqs` on MongoDB. Only the detail page reads them.
  - On MongoDB, published listings and all parks (~3 MB, read on most public pages) are cached in memory per server instance and checked against a version stamp (`meta.catalogue`) on each request. Any write to listings or parks must call `bumpCatalogue()` in `repo/mongo.ts`, or other instances keep serving the old copy for up to 10 minutes. Without this cache, pages took 20–30 s, because Atlas throttles transfer.
- **Server actions** (`src/lib/actions.ts`)
  - Check every input with zod.
  - Enforce authentication, roles and ownership inside each action.
  - Return `FormState`. On failure, return `values` so the form can keep what the user typed.
- **Auth** (`src/lib/auth.ts`)
  - Sessions are JWTs signed with jose and stored in an httpOnly cookie.
  - `requireUser(roles)` is the guard to use in pages.
  - `src/proxy.ts` is only an early redirect for logged-out visitors. It is not where security is enforced.
- **Search** (`src/lib/search.ts`): `parseQuery` checks URL params against fixed lists of allowed values. Never pass raw request input into a query; v1 had NoSQL injection from doing that.

## Next.js 16 rules that bite

- Anything that reads `params`, `searchParams` or `cookies()`, or touches the store, must sit inside `<Suspense>`. The usual pattern: the page is synchronous and wraps an async content component in `<Suspense>`.
- Pages may only export Next.js conventions such as `metadata` and `generateMetadata`. Put shared components in `src/components/`.
- **Forms**
  - Don't use `<form action={serverAction}>` on forms that contain `<select>`s. React resets the form after the action, and selects jump back to their first option.
  - Instead, submit through `onSubmit` with `startTransition(() => action(formData))`, as in `listing-form.tsx`.
- **Multi-step buttons:** when a "Continue" button turns into "Submit", give each a different `key`. Otherwise one click both advances the step and submits the form.

## Product rules (from the PRD)

- **Social proof must be real.**
  - Never seed or invent interest or view counts outside demo mode.
  - Count one interest per browser (cookie `aud_vid`).
  - Owners can't add interest to their own listings.
  - Hide any count below `SOCIAL_PROOF_MIN`.
- **Leads must be stored before the UI shows success.** v1 silently dropped leads.
- **Never send `passwordHash` or email to the client.** Pass users through `toPublicUser()`.
- **Masked contact** (`src/lib/contact.ts`):
  - An enquiry opens a private conversation at `/enquiries/<id>`. The buyer reaches it from the browser they sent it on (`buyerVid`) or with the link token (only its hash is stored).
  - A lister sees the buyer's number only when both have opted in: the buyer by sharing, the lister by accepting. Use `buyerPhoneFor()` wherever a lead's phone is rendered.
  - Admins see every number: they run the desk that answers migrated listings.
- **Prices:**
  - Always include a price basis: `total`, `per_sqft`, `per_acre` or `per_sqft_month`.
  - Format with `inr()` / `priceLabel()` from `src/lib/format.ts` (lakh and crore).
  - Store area together with its unit, and use `areaSqft()` to normalise it.
- **Migrated v1 data:**
  - Real records. Never seed interest or views for them, and they start at verification level 0.
  - The old brand name must not appear anywhere in v2: not in UI, data, code, docs or Blob paths. Migration scripts take it from `LEGACY_BRAND` / `LEGACY_SITE_URL`.
  - A price of 0 means "on request" and an area of 0 means "size on request". Use `hasPrice()` / `hasArea()`, and expect `normalisedRates()` to return `undefined`.
  - `clusterSlug` may be `""` for properties outside the launch clusters. Fall back to city and state.
  - Descriptions are plain text. Render them as text, never as HTML.
- **Content:**
  - No hotlinked or borrowed assets (v1 hotlinked the old domain). Photos live in our Vercel Blob store.
  - No stock photos posing as property photos.
  - No real people's or companies' names in demo data.
- **Broker attribution:** `?ref=<handle>` on listing URLs credits leads and interest to that broker. Storefront links must keep the ref.

## Testing

There is no automated test suite in the repo yet. The prototype was checked with a Playwright script that drives the installed Chrome through: search, map, interest, enquiry, requirement form, compare, storefront ref links, broker signup → list → admin approve → storefront, and role guards. Turning that into a `web/e2e/` suite is the next task.
