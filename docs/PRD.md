# Audyogh v2: product requirements

Status: draft v0.2, 17 Dec 2026. The prototype covering the P0 flows is in `web/` on branch `rebuild/v2`. · Inputs: [AUDIT.md](AUDIT.md), [RESEARCH.md](RESEARCH.md)

## 1. Problem

People in India looking for industrial land, sheds, warehouses or space in an industrial park have no single trustworthy place to search.

- The supply is spread across state IDC portals, horizontal property portals, IndiaMART-style directories, WhatsApp groups and local brokers.
- Listings rarely show price, title or CLU status, power availability, or whether the asset still exists.
- Our v1 site, the closest product, has the right data model. But it hides prices, its "verified" claims have no evidence behind them, it routes every lead to its own team, and it offers sellers no tools.

## 2. Positioning

**Audyogh is the trusted, priced, verified marketplace for industrial real estate in India.**

Every listing shows:
- a price, or a clearly stated price range
- a verification level backed by evidence, with the date it was last verified
- the industrial attributes a plant head actually asks about: power, roads, pollution category, land use and connectivity

### Why each side shows up

**The cold-start problem.** Industrial demand is infrequent: an occupier searches once every few years. Supply is thin and held by local brokers, and both sides move to WhatsApp quickly. The plan is built around getting both sides to show up from day one.

**Occupiers come for four things:**
- Prices on every listing, which competitors mostly don't show.
- Industrial specifications they can filter on (kVA, CLU, pollution category, road width, distance to highway or port), so they can rule sites out from a desk.
- Verification backed by evidence.
- **The requirement desk.** "Tell us what you need, get 3–5 matching options on WhatsApp within 48 h." At launch, Audyogh operations staff fill these requests by hand. The desk works even while inventory is thin, and it shows what real demand looks like.

**Listers come for qualified demand:**
- **Owners and developers** get free listings, leads that state a real requirement, and verification that helps them close. A vacant shed costs its owner money every month.
- **Brokers** are included, not banned, because they hold most resale and lease supply. They get leads they would not otherwise see, a verified profile and lead tools, and they become the paying customers later.

**Seeding supply.** Audyogh does not wait for listers:
- Import public IDC vacant-plot lists (for example MIDC) and India Industrial Land Bank park data.
- Operations staff sign up brokers cluster by cluster and turn the WhatsApp messages brokers already forward into listings.
- Go deep in one or two clusters before going wide.

### Go-to-market (India)

1. **Organic search is the primary channel.**
   - Long-tail, high-intent pages for each combination of cluster, asset type and deal type, for example "industrial land for sale in Chakan" or "warehouse on rent in Bhiwandi". Hindi pages follow.
   - Guides on CLU, IDC allotment, GST on leases and state subsidies.
   - Every page is server-rendered.
2. **WhatsApp sharing and alerts.**
   - Every listing URL produces a rich preview card with photo, price and specifications.
   - When brokers forward these cards into groups, each forward is a branded distribution.
   - Saved-search alerts bring users back.
3. **Data PR.**
   - A quarterly Audyogh Rate Index for each cluster.
   - An IDC auction tracker with deadline alerts.
   - Both should earn press coverage and backlinks (ET Realty, Moneycontrol).
4. **Partners.** Referral fees for industry associations (MCCIA, local industry associations), chartered accountants, lawyers, architects, EPC contractors, and MSME lenders such as SIDBI.
5. **Paid ads, small and targeted.**
   - Google Search ads on high-intent queries in the launch clusters.
   - LinkedIn ads for corporate expansion heads and NRI investors.

**Pilot before scaling.**
- One cluster (proposed: Pune–Chakan), 90 days, about 150 listings, about 100 requirements.
- Measure the match rate, lister response time and cost per qualified lead.
- First, run 15–20 user interviews to test the hypothesis that WhatsApp and brokers dominate how occupiers search.

### Principal risks

- **Disintermediation.** Mitigated by revenue from lead generation and subscriptions, not a cut of each transaction.
- **Verification needs operations staff.**
- **Low purchase frequency** means demand depends on SEO, not retention.
- **No primary data yet** on how buyers search.

## 3. Users

| Persona | Needs | Today they use |
|---|---|---|
| **Occupier**: MSME owner, plant or expansion head, 3PL, manufacturer, NRI or foreign investor | Find a site that fits their size, budget, location, power and compliance needs; compare sites; trust the information | Brokers, WhatsApp, IDC portals, consultants |
| **Owner or developer**: park developer, landowner, shed owner | Reach qualified demand and get enquiries, not spam | Brokers, IndiaMART, 99acres |
| **Broker or channel partner** | Show their inventory, receive leads, build a reputation | WhatsApp, IndiaMART, portals |
| **Audyogh operations team (admin)** | Review and verify listings, route leads, sell services | (v1 dashboard, partly broken) |

## 4. Goals for the first 6 months after launch

These are proposed. Confirm the targets with the founder.

- 1,000 published listings in 4 launch clusters, with at least 40% at Document-verified level or above.
- 1,500 qualified leads a month, where qualified means a verified phone number plus a stated requirement.
- At least 20% of leads that get a response from the lister within 2 hours.
- 50 paying broker or developer accounts.

## 5. Scope

### P0: MVP, needed for launch

1. **Search and discovery**
   - Asset types: industrial plot or land, shed or factory, warehouse, industrial park, built-to-suit.
   - Deal type: sale, lease, or IDC allotment.
   - Filters: state and cluster, size range in any unit, price range, power (kVA), pollution category, land-use status, verification level, posted by (owner, developer, broker, IDC).
   - Filter state is kept in the URL, so every search can be shared and indexed.
   - List and map views. Sorting by relevance, newest, price and size.
2. **Listing page**
   - Price shown in ₹ lakh or crore, plus a normalised ₹/sq ft and ₹/acre, or ₹/sq ft/month for leases.
   - Lease terms: tenure, lock-in, escalation, deposit.
   - Industrial specifications: power, water, road width, clear height, docks, floor load, fire NOC.
   - Compliance: title type (freehold or leasehold), CLU status, pollution category.
   - Connectivity: distances to highway, airport, railway, port and ICD.
   - Parent park and its amenities.
   - Verification panel: which checks passed, and when.
   - Server-rendered, with structured data for search engines.
3. **Enquiry, the heart of the business**
   - One form: name, phone, requirement and preferred contact channel.
   - The lead is stored with the listing id and source page, then sent to the lister and to Audyogh operations.
   - Phone OTP is P1.
   - A WhatsApp click-to-chat deep link is always offered as a fallback.
   - The form never shows success unless the lead is actually stored.
4. **Requirement desk** (demand side, the launch hook)
   - A short "tell us what you need" form: asset type, deal type, cluster, size, budget, timeline, power needs.
   - Each submission becomes a lead in the admin inbox. Operations staff match it to listings by hand and reply on WhatsApp.
   - The form is prominent on the home page and on searches that return no results.
5. **List a property** (supply side)
   - A guided form in steps, with save-as-draft and photo upload.
   - Account creation happens inside the flow, and photos can be uploaded before signing in.
6. **Accounts and roles**
   - Roles: occupier, lister (owner, developer or broker), admin.
   - Sessions use httpOnly cookies.
   - Roles are enforced on the server, in every route handler and action.
7. **Lister and broker dashboard**
   - The lister's listings, each with its status, views, interest count and leads.
   - Quick inventory actions: edit, mark sold or let out, and "still available".
8. **Broker storefronts and shareable links**
   - Every broker gets a public page at `/b/<handle>` with:
     - their verified profile (KYC level, RERA number, clusters they cover, years active)
     - their live inventory
     - real activity counts
     - a WhatsApp button
   - A rich link preview so the page shares well on WhatsApp.
   - Any listing link opened from a storefront, or carrying `?ref=<handle>`, credits that broker with the leads and interest it generates. This rewards brokers for distributing Audyogh links.
   - The storefront updates as soon as the broker changes their inventory. They share one link once, not a new PDF every week.
9. **"I'm interested" and social proof**
   - A one-tap interest button on every listing, with no login needed.
   - Each browser is counted once per listing (an anonymous cookie id). An optional phone number turns the interest into a lead that gets updates.
   - Listing cards and pages show **real** counts only: interested businesses, enquiries, site visits requested, and views for the week. Counts appear only once they pass a minimum, so a listing never shows "0 interested".
   - Brokers see interest trends, plus the contact details of anyone who left a phone number.
   - Fake counts, seeded counts, and counts that count the lister's own interest are not allowed. Admins can reset counts on a listing that has been gamed.
8. **Admin console**
   - Review queue: approve, reject, or ask for changes.
   - Set the verification level and attach evidence.
   - Lead inbox with statuses.
   - Manage parks and services.
9. **Compare:** up to 4 listings side by side, saved in the browser.
10. **Content and SEO**
    - Cluster pages, e.g. "Industrial land in Chakan".
    - Blog and guides.
    - Sitemap and `robots` file.
    - Correct metadata and Open Graph tags on every page.

### P1: within about 8 weeks of launch

- Phone OTP login and lead verification.
- WhatsApp Business API: lead notifications to listers, and new-listing alerts for saved searches.
- Saved searches and a shortlist.
- Hindi interface.
- Masked phone numbers.
- **Services marketplace:** fixed-price title search report, CLU and approval check, power-feasibility check, survey. These are bookable and carry over from v1's service categories.
- **IDC auction and scheme tracker:** start manually with MIDC, GIDC, YEIDA and RIICO.
- Map overlays: highways, ports, ICDs, SEZs.

### P2: later

- Incentive estimator and landed-cost calculator (state, sector, stamp duty, GST).
- Deal room with document vault behind an NDA.
- Quarterly **Audyogh Rate Index** for each cluster.
- Broker CRM and public profiles with reviews.
- Gujarati, Marathi, Tamil and Telugu.
- Posting a listing by forwarding a WhatsApp message.
- Flexible warehousing.
- A category for powered land suited to data centres.

### Out of scope

- Payments and escrow.
- Residential or commercial office listings.
- Countries outside India.

## 6. Verification levels

| Level | Badge | Evidence |
|---|---|---|
| 0 | Unverified | Phone number confirmed only. Shown, but ranked lower. |
| 1 | KYC verified | Lister's identity and phone confirmed; broker RERA number where applicable. |
| 2 | Documents verified | Title document (sale deed, IDC allotment or lease deed), latest 7/12 extract or khatauni, encumbrance certificate, and CLU where claimed. Reviewed by the Audyogh team. |
| 3 | Site verified | Geotagged photos or video from a site visit, with the date. |

- Each level shows the date it was verified.
- A listing that has not been refreshed in 90 days is flagged as stale.
- A stale listing is unpublished after 120 days unless it is reconfirmed.

## 7. Monetisation, in stages

1. **Launch: free listings** to build supply. Revenue comes from managed deals ("Audyogh Assist" success fee) and referral fees from service partners.
2. **From month 3: subscriptions** for brokers and developers. Paid tiers get more listings, priority ranking, a verified badge, a CRM and featured park microsites.
3. **From month 6:** fixed-price diligence services, then paid reports and Rate Index data.

## 8. Data model (v2)

Changes from v1:
- The v1 split between "Property" (park) and "ResellProperty" becomes **Park** plus **Listing**, where a listing may belong to a park.
- The v1 entities Queries, Services and Blog become **Lead**, **Service** and **Post**.

**Listing**
- **Identity:** id, slug, title, assetType, dealType, status (draft → pending → published, rejected, archived).
- **Ownership:** ownerId, postedBy.
- **Location:** state, district, city, cluster, address, lat/lng, parkId?
- **Size:** area { value, unit }, areaSqft (normalised).
- **Price:** price { amount (₹), basis: total | per_sqft | per_acre | per_sqft_month }, plus lease terms.
- **Specifications:**
  - powerKva, water, roadWidthFt, clearHeightFt, docks, floorLoad, fireNoc
  - titleType, cluStatus, pollutionCategory
  - distances { highway, airport, rail, port, icd, city }
- **Trust and media:** verification { level, checks[], verifiedAt }, media[], documents[]
- **Timestamps:** createdAt, refreshedAt

**Park**
- Carries over v1's taxonomy: parkTypes, ownership, total area, plot-size buckets, pollution categories, green rating, incentives, brochures and amenities.

**Lead**
- listingId?, kind (enquiry, requirement, service, contact), name, phone (string, E.164 format), email?, message, requirement { … }, channel, sourcePath, status (new, contacted, qualified, closed, spam), assignee.

**User**
- name, phone, email, role (occupier, lister, admin), listerType (owner, developer, broker), RERA number, verified.

## 9. Non-functional requirements

- **Security:**
  - Passwords hashed with bcrypt; sessions in httpOnly cookies; roles checked on the server.
  - Every input validated with zod, and Mongo filters built from fixed lists of allowed fields.
  - Uploads restricted by type and size.
  - Rich text sanitised.
  - Rate limits on authentication and lead endpoints.
  - No secrets in client code.
- **Performance:**
  - Server-rendered or ISR for listing, search, park and blog pages.
  - LCP under 2.5 s on mid-range Android over 4G.
  - Images through next/image, from an allowlist of hosts.
- **Accessibility:** WCAG 2.2 AA for contrast, keyboard use and form labels.
- **Data protection:** DPDP Act 2023. Show a consent notice on lead forms, collect only the data needed, honour deletion requests, and reveal a lister's phone number only after an enquiry.

## 10. Metrics

**North star:** qualified leads that receive a lister response within 24 hours.

**Supporting metrics:**
- Search → listing view → enquiry conversion
- Share of listings at Documents verified (level 2) or above
- Median listing age
- Lister response time
- Paid accounts

## 11. Delivery plan

1. **Prototype (this branch).**
   - New Next.js app in `web/`, with the core search → listing → enquiry flow, list-your-property, lister dashboard and admin review queue.
   - Runs on seeded demo data when no database is configured.
2. **Beta.**
   - Connect MongoDB and Vercel Blob, and migrate v1 records with a script.
   - Phone OTP.
   - Seed 4 clusters with real, verified listings.
   - Recruit 20 brokers and developers.
3. **Launch.** Point `vercel.json` at `web/` and retire `frontend/` and `backend/`.

## 12. Open questions for the founder

1. Launch clusters: are Pune–Chakan, Chennai–Sriperumbudur, NCR–Manesar–Bawal and Ahmedabad–Sanand right?
2. Will Audyogh run a managed-deal or brokerage desk at launch, or stay a pure marketplace?
3. Is there production data in v1's MongoDB that must be migrated?
4. Brand: are the existing navy and orange colours and the logo final? Do we have licences for the Youth and Banana Grotesk fonts?
5. Should we validate the "WhatsApp first" hypothesis with 15–20 user interviews before building P1?
