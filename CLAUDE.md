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
  - `src/lib/store.ts` is the only data-access module. It is a demo store held in memory, with the JSON file in `.data/` as a backup.
  - Every read calls `await connection()`, so pages always show live data.
  - Keep its exported function signatures when you swap in MongoDB.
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
- **Prices:**
  - Always include a price basis: `total`, `per_sqft`, `per_acre` or `per_sqft_month`.
  - Format with `inr()` / `priceLabel()` from `src/lib/format.ts` (lakh and crore).
  - Store area together with its unit, and use `areaSqft()` to normalise it.
- **Content:**
  - No hotlinked or borrowed assets (v1 hotlinked indlay.com).
  - No stock photos posing as property photos.
  - No real people's or companies' names in demo data.
- **Broker attribution:** `?ref=<handle>` on listing URLs credits leads and interest to that broker. Storefront links must keep the ref.

## Testing

There is no automated test suite in the repo yet. The prototype was checked with a Playwright script that drives the installed Chrome through: search, map, interest, enquiry, requirement form, compare, storefront ref links, broker signup → list → admin approve → storefront, and role guards. Turning that into a `web/e2e/` suite is the next task.
