# Codebase audit: legacy Audyogh (v1)

Audited 17 Dec 2026 on commit `6e9724d`. Every source file in `frontend/` and `backend/` was read: about 30k lines across roughly 230 files.

**Verdict: rewrite.** The domain model is good and India-specific, and it carries over to v2. The code does not. Security holes are present in every layer, leads are silently lost, and the site renders nothing for search engines.

## Fix now, before anything else

These affect the live v1 deployment whether or not v2 ships.

| # | Problem | Where | Action |
|---|---|---|---|
| 1 | A Google Maps API key is hardcoded and committed | `frontend/src/components/ListingPageComponents/ExpandedMap/ExpandedMap.tsx:23` | Rotate the key in Google Cloud and restrict it by HTTP referrer |
| 2 | An admin JWT is hardcoded in the client bundle and set as the global axios header. It expired in Dec 2024. | `frontend/src/app/dashboard/property-types/page.tsx:7` | Rotate `SECRET_KEY`. It may have been shared or reused. |
| 3 | Public resale endpoints return the full agent `User` document, **including the bcrypt password hash** | `backend/controllers/ResellPropertyController.js` (`populate("agent_id")`) | Select only public fields |
| 4 | `POST /api/property/updateStatus` has no authentication, so anyone can publish or unpublish any park | `backend/server.js` | Require admin |
| 5 | `/api/filter-options/*` create, update and delete have no authentication | `backend/routes/PropertyFilterOptionRoutes.js` | Require admin |
| 6 | Login logs the request body, so passwords appear in logs | `backend/controllers/UserController.js` `loginUser` | Remove the log line |

## Backend (Express 4 + Mongoose 8)

**Authorization**
- Any user can self-register as `agent`, and the first signup on an empty database becomes admin.
- Park `update`, `delete` and `publish` check only that the caller is logged in. There is no ownership or admin check, so any agent can edit, delete or publish any park. `update` also overwrites `agent_id` with the editor's id.
- Resale create spreads `req.body` after `agent_id`, so the body can override the owner. Resale update passes `req.body` straight into `findByIdAndUpdate`, so an agent can set `isApproved: true` on their own pending listing.
- Writes to schemas and navbar tabs need only a login, not admin.

**Injection**
- In `getAllProperties`, `queryParams[key] = filterQueries[key]` lets `?isReadyToPublish[$ne]=x` override the published filter, which leaks drafts.
- The resale and services filters have the same problem. The resale filter also builds `new RegExp(userInput)`.
- `searchProperty` interpolates unescaped regex, which allows ReDoS.

**Other gaps**
- No rate limiting, no helmet, wide-open CORS. Login responses differ between "User not found" and "Invalid password", which enumerates users.
- Uploads have no type or size limits and go to a public bucket.

**Bugs**
- `GET /api/property/nonPublished` is unreachable because `/:slug` is registered first.
- `getAnalytics` never responds for role `user`. `getStructuredFitlerOptions` swallows errors in an empty `catch`, so the request hangs.
- `getPropertyBySlug` returns unpublished drafts.
- `Queries.phone` is a `Number`, so leading zeros and `+91` are lost. A lead is not linked to the listing it came from.
- Every park must have `greenRating`, because the field is `required`.
- `AgentPropertiesController` imports `{ default }`, which is undefined, so it is dead code. `scripts/employeeToAdmin.js` throws on start.
- The project still depends on `aws-sdk` v2 (end of life) and the deprecated `crypto` npm package. `fast-xml-parser` and `slugify` are unused.
- There are no tests, no linting and no types, and response shapes are inconsistent.

## Frontend (Next.js 14, App Router)

**Architecture**
- Every page is `"use client"` and fetches through 17 axios contexts. Server-rendered HTML contains only a spinner, so there is no SEO.
- There is no root layout. Four route groups each render their own `<html>`, which forces full reloads between them.
- `middleware.ts` does nothing: its matcher lacks `*`, and it reads cookies with `js-cookie`, which only works in the browser. Role checks happen only in the browser.

**Security**
- Auth cookies are set by JavaScript with no `httpOnly`, `secure` or `sameSite` flags.
- The draft preview pages render listing HTML unsanitised. An agent can plant a script that runs when an admin reviews the listing.
- `next.config.mjs` allows images from any host (`"**"`), so the image optimiser works as an open proxy.
- Next.js 14.2.23 is affected by CVE-2025-29927 (middleware bypass). axios 1.7.8 has known CVEs.

**Lost leads (business-critical)**
- The "Get in touch" sidebar on property, resale and blog pages validates the form, shows a success toast and sends nothing (`components/atoms/GetInTouchModal.jsx:55`).
- The service enquiry form has no submit handler. The contact page has no form.
- Anonymous `/post-property` can never submit, because uploads require a token. Its form data, including contact details, is put into a `?data=` URL.

**Broken features**
- Resale filters never refetch, and pagination is hardcoded to one page.
- The dashboard property list stops at 12 items, and its charts show fake data.
- The resale draft page crashes because it calls undefined functions.
- Users delete, blog delete and blog publish are no-ops or throw.
- Both detail pages break the rules of hooks.
- The search bar imports `node:crypto` into a client bundle.

**Code quality**
- There are 5 property-card variants and 3 copies of the resale form. The detail pages are about 80% copy-paste, and files run to about 1,000 lines each.
- Theme tokens conflict with NextUI. The DM Serif font never loads because its name doesn't match. There are 25 overlapping breakpoints.
- `public/` is 69 MB, mostly unused, including a 36 MB video.

**Leftover branding and borrowed assets**
- The package is still named after the old brand.
- Park logos are hotlinked from the old domain, and images come from another project's S3 bucket (`fossip-restaurants-storage`).
- The about, contact and terms pages are lorem ipsum.

## What carries into v2

- **Industrial park model:**
  - Park-type taxonomy (23 types), ownership (government, private, PPP, JV, …), park area and unit
  - Plot-size buckets
  - CPCB pollution category (red, orange, green, white) and green rating
  - Incentives and brochure PDFs
  - Distances to highway, airport, railway, seaport and city
- **Resale and individual-asset model:**
  - Link to its parent park
  - Area units including bigha, kanal and marla
  - Facing, road width, freehold/leasehold, posted-by (owner, builder, agent), loan availability
- **Workflows:**
  - Draft → review → publish
  - Lead capture with a source page
  - Service category → service
  - Blog
- **UX ideas:**
  - Grid / list / map toggle with price pins
  - Compare
  - Filter state in the URL
  - Collection tiles as entry points
