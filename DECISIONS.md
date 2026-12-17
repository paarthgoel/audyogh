# Decisions

Every product decision for Audyogh: when, what, who decided, why, and what it replaces.
Newest first. Owner: Paarth (founder). Kept up to date by Claude at the end of every decision.
Last updated: 17 Dec 2026.

| # | Date | Decision | Decided by | Why | Replaces |
|---|---|---|---|---|---|
| D9 | 17 Dec 2026 | **Property photos ship with the site itself** (`web/public/photos`, 1,359 compressed copies of the old site's originals, 80 MB) instead of Vercel Blob. | Paarth asked for photos without waiting; Claude chose the route | The Blob store was suspended after going over the free plan's monthly operations limit. Bundled photos cost nothing extra and skip the image optimiser, so no other free-plan limit can break them. Photos that listers upload still go to Blob, so **uploads fail until the store is restored** (Vercel Pro or the monthly reset). | Photos served from Vercel Blob |
| D8 | 17 Dec 2026 | **Launch domain: audyogh.ai** (GoDaddy, registered Apr 2025), pointed at Vercel. *Live 17 Dec 2026 with https.* | Paarth | audyogh.com turned out to be unregistered (.com registry lookup, 17 Dec 2026); audyogh.ai is already owned and carries the new brand. | audyogh.com |
| D7 | 17 Dec 2026 | **Go live today as a public beta**, and continue the stages alongside it. Paarth builds an SEO and AEO bot himself. | Paarth | Google takes weeks to months to rank a new site, so every day live counts. What the stages teach us then reshapes a live site rather than an unseen prototype. | Stage 10 as the only launch point |
| D6 | 17 Dec 2026 | **Who pays first: industrial park developers and operators**, for example per qualified enquiry or for a featured listing (pricing still to be set). Space-seekers use Audyogh free. | Paarth | Our 949 parks are their stock, they already have marketing budgets, and a qualified enquiry for a plot is worth a lot to them. Brokers, and paid services for seekers, come later. | — |
| D5 | 17 Dec 2026 | **Targets for D4 wait for the old site's real numbers** (Search Console if it exists, Hotjar sessions, enquiries saved in the old database). | Paarth | Targets should start from a real baseline, not a guess. | — |
| D4 | 17 Dec 2026 | **Main success number: qualified enquiries per month**, meaning a real person asking about a specific property or area, with a size and a timeline. Watched alongside it: **visitors from Google per month** as the early signal. Targets not yet set. | Paarth | Enquiries show we actually helped someone find space, and they're what brokers and developers will pay for later. Google traffic shows up before enquiries and tells us whether the "rank high" plan is working. | — |
| D3 | 17 Dec 2026 | **The pain we solve first: finding what's actually available right now, and at what rate.** Trust (title, land use), specs and broker hassle come after. | Paarth | It matches what space-seekers search for ("MIDC plot availability", "GIDC plot price list", "industrial plot rate in YEIDA", "allotment status"). Today the answer is spread across state portals that are only open at certain times, and across listings that are stale or hide the price. | — |
| D2 | 17 Dec 2026 | **First group we solve for: people looking for an industrial space**, meaning small and mid-size manufacturers and warehouse users. Owners, investors, brokers and dealers come later. | Paarth | Google India autocomplete (checked 17 Dec 2026) shows most industrial-property searches come from them, by place: "warehouse for rent in Manesar", "industrial plot for sale in IMT Sohna", "MIDC plot availability". Their pain (scarce genuine plots, opaque allotment, scattered government data) is backed by sources in docs/01-research.md. Supply-side groups follow wherever this demand is. | The earlier PRD, which served all groups at once |
| D1 | 17 Dec 2026 | Restart planning at Stage 1 of the staged process (brief → research → PRD → … → pilot), reusing what's already built. Scope: India; property owners, investors, brokers and dealers, buyers and sellers. Goal: find **one** thing to win traction on and rank high on Google for. | Paarth | Much of the current product was built on assumptions rather than tested answers. | Building features straight from the first PRD |

## Stage 1 answers so far (go into docs/00-brief.md)

- **Who:** people looking for an industrial space: small and mid-size manufacturers, and warehouse users (D2).
- **What hurts:** finding what's actually available right now, and at what rate (D3).
- **How they cope today (Paarth, 17 Dec 2026):** they call local brokers, and they check state agency websites (MIDC, GIDC, YEIDA and others).
- **Who pays (D6):** industrial park developers and operators.
- **Deadline (D7):** live today, 17 Dec 2026. **Budget:** deferred.
- **Why now (Paarth, 17 Dec 2026):** (1) more demand than ever: manufacturing occupiers took 34 mn sq ft in FY2025, up 55% (Knight Frank), driven by China+1 and PLI, so many first-time seekers have no broker network; (2) our head start: 949 parks and 1,095 properties carried over from the old site.

## Open questions

0. **Paarth:** add audyogh.ai to Google Search Console and submit the sitemap; upgrade Vercel to Pro (needed again only for new photo uploads); sign up so Claude can make you admin.
1. Old site's numbers: Google Search Console clicks (if set up), Hotjar sessions per month, enquiries per month (Paarth to look up)
2. Monthly budget: deferred by Paarth on 17 Dec 2026 ("later"). Deadline answered: today (D7).
3. Do you have a Google Ads account? Keyword Planner is free inside it and gives real monthly search numbers.

## Suggestions (not approved; not to be built until Paarth says yes)

1. **Structured facts for the SEO/AEO bot:** per-park and per-industrial-area pages with schema.org data, plus a machine-readable feed (for example `llms.txt` and a JSON export), so search engines and AI answer tools can quote Audyogh accurately.
2. **Permanent redirects from the old site's URLs** to the matching Audyogh pages, so its Google ranking carries over.
