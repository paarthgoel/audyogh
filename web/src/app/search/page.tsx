import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BellRing, ChevronDown, CircleHelp, List, Map as MapIcon, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { ASSET_TYPES, CLUSTERS, DEAL_TYPES, POSTED_BY, clusterBySlug } from "@/lib/constants";
import { paginate, parseQuery, rankListings, toSearchParams, type SearchQuery } from "@/lib/search";
import { buildPlaces, parseBrief, sizeText, type Place } from "@/lib/brief";
import { listingPin } from "@/lib/pins";
import { getProof, getPublishedListings, proofLines } from "@/lib/store";
import { AutoSubmitSelect } from "@/components/auto-submit";
import { HoverSync } from "@/components/hover-sync";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { RequirementForm } from "@/components/requirement-form";

export const metadata: Metadata = {
  title: "Search industrial property",
  description: "Filter industrial land, sheds, warehouses and park plots across India by state, size, price, power and verification level.",
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

const BUDGETS: [string, string][] = [
  ["1000000", "Up to ₹10 L/mo"],
  ["3000000", "Up to ₹30 L/mo"],
  ["50000000", "Up to ₹5 Cr"],
  ["150000000", "Up to ₹15 Cr"],
  ["500000000", "Up to ₹50 Cr"],
];
const LEVELS: [string, string][] = [["1", "KYC or better"], ["2", "Documents or better"], ["3", "Site verified"]];
const POLLUTION: [string, string][] = [["white", "White"], ["green", "Green"], ["orange", "Orange"], ["red", "Red"]];
const KVA: [string, string][] = [["100", "100+ kVA"], ["300", "300+ kVA"], ["500", "500+ kVA"], ["1000", "1 MVA+"]];

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const all = await getPublishedListings();
  const places = buildPlaces(all);
  const q = resolveBrief(parseQuery(await searchParams), places);
  const { listings: results, fit } = rankListings(all, q, places);
  const fitMode = q.fit === "on";
  const place = q.near ? places.get(q.near) : undefined;
  const fitQuery = fitMode ? toSearchParams({ ...q, view: undefined, sort: undefined, page: undefined }) : undefined;
  const { items, page, pages } = paginate(results, q.page);
  const proof = await getProof(items.map((l) => l.id));
  const cluster = q.cluster ? clusterBySlug(q.cluster) : undefined;
  const states = [...new Set(all.map((l) => l.state))].sort();
  const state = q.state ? states.find((s) => s.toLowerCase() === q.state!.toLowerCase()) : undefined;
  const what = q.asset ? ASSET_TYPES[q.asset].plural : "Industrial properties";
  const where = place ? `${place.label} (${q.within ?? 40} km)` : cluster ? cluster.name : state ?? (q.q ? `“${q.q}”` : "India");
  const deal = q.deal === "lease" ? " for lease" : q.deal === "sale" ? " for sale" : q.deal === "allotment" ? " on allotment" : "";
  const mapOnly = q.view === "map";

  return (
    <div>
      <FilterBar q={q} states={states} state={state} />
      {fitMode && <BriefStrip q={q} places={places} state={state} />}

      {/* Map-led split: the corridor matters more than the photo, so the map takes the larger half (left). */}
      <div className={`grid ${mapOnly ? "" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,46rem)]"}`}>
        <aside aria-label="Map of results" className={mapOnly ? "" : "hidden lg:block"}>
          <div className={`relative ${mapOnly ? "h-[calc(100dvh-8.5rem)]" : "sticky top-[129px] h-[calc(100dvh-129px)]"}`}>
            <ListingMap className="h-full" flush pins={(mapOnly ? results : items).map(listingPin)} />
            <p className="pointer-events-none absolute top-4 left-4 z-[400] rounded-lg bg-ink/80 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur">
              {(mapOnly ? results.length : items.length).toLocaleString("en-IN")} of {results.length.toLocaleString("en-IN")} properties
            </p>
          </div>
        </aside>

        <section aria-labelledby="results-h" className={mapOnly ? "hidden" : "min-w-0 px-4 py-6 sm:px-6 lg:border-l lg:border-line"}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 id="results-h" className="text-2xl">
                {fitMode ? (
                  <>Best matches for your brief</>
                ) : (
                  <>
                    {what}
                    {deal} in {where}
                  </>
                )}
              </h1>
              <p className="mt-1 text-sm font-semibold">
                {results.length.toLocaleString("en-IN")} {results.length === 1 ? "result" : "results"}
                {fitMode && <span className="font-normal text-muted">{place ? ` near ${place.label} (closest within ${q.within ?? 40} km score highest)` : state ? ` in ${state}` : ""}, ranked by fit</span>}
                {pages > 1 && <span className="font-normal text-muted"> · page {page} of {pages}</span>}
              </p>
            </div>
            <form action="/search" className="flex items-center gap-1">
              {hidden(q, ["sort", "page"])}
              <label htmlFor="sort" className="text-sm font-semibold text-accent-600">Sort:</label>
              <AutoSubmitSelect id="sort" name="sort" defaultValue={q.sort ?? (fitMode ? "fit" : "relevance")} className="cursor-pointer bg-transparent py-1 pr-1 text-sm font-semibold text-accent-600 focus:outline-none">
                {fitMode && <option value="fit">Best fit</option>}
                <option value="relevance">Verified first</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="size_desc">Largest first</option>
              </AutoSubmitSelect>
              <noscript>
                <button className="btn-ghost py-2">Sort</button>
              </noscript>
            </form>
          </div>

          {!fitMode && <ActiveFilters q={q} state={state} />}

          {results.length === 0 ? (
            <div className="card p-6 md:p-8">
              <h2 className="text-xl">No exact matches yet. Let us find it for you.</h2>
              <p className="mt-1 mb-6 text-sm text-muted">
                Much industrial inventory is never listed publicly. Tell us your requirement and our team will WhatsApp you options from developers, brokers and owners within 48 hours.
              </p>
              <RequirementForm defaults={{ cluster: q.cluster, asset: q.asset, deal: q.deal }} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {items.map((l, i) => (
                  <HoverSync key={l.id} id={l.id}>
                    <ListingCard listing={l} proof={proofLines(proof[l.id])} priority={i < 2} fit={fit[l.id]} query={fitQuery} />
                  </HoverSync>
                ))}
              </div>
              <Pager q={q} page={page} pages={pages} />
              <AlertCta q={q} />
            </>
          )}
        </section>
      </div>

      {/* Mobile: floating list/map switch, as on Airbnb and Zillow */}
      <Link
        href={`/search?${toSearchParams({ ...q, view: mapOnly ? undefined : "map", page: undefined })}`}
        className="btn-primary fixed bottom-6 left-1/2 z-30 -translate-x-1/2 px-5 shadow-[var(--shadow-pop)] lg:hidden"
      >
        {mapOnly ? (
          <>
            <List className="size-4" aria-hidden /> Show list
          </>
        ) : (
          <>
            <MapIcon className="size-4" aria-hidden /> Show map
          </>
        )}
      </Link>
      {mapOnly && (
        <div className="container-x hidden pb-6 lg:block">
          <Link href={`/search?${toSearchParams({ ...q, view: undefined })}`} className="btn-ghost">
            <List className="size-4" aria-hidden /> Back to list
          </Link>
        </div>
      )}
    </div>
  );
}

/**
 * A brief arrives as free text (?brief=…) from the hero or the brief box. Read it into criteria here, so a shared
 * brief link always shows the same results. Text with nothing recognisable falls back to a keyword search.
 */
function resolveBrief(q: SearchQuery, places: Map<string, Place>): SearchQuery {
  if (!q.brief || q.fit === "on") return q;
  const { query, understood } = parseBrief(q.brief, places);
  if (!understood.length) return { q: q.brief.slice(0, 80), view: q.view };
  return { ...query, view: q.view };
}

/** The brief, read back as criteria the buyer can remove one by one, and what "?" means. */
function BriefStrip({ q, places, state }: { q: SearchQuery; places: Map<string, Place>; state?: string }) {
  return (
    <div className="border-b border-line bg-accent-50/60 px-4 py-2.5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Your brief:</span>
        <ActiveFiltersInline q={q} state={state} places={places} />
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
          <CircleHelp className="size-3.5" aria-hidden /> Fit counts only what a listing states. Not stated never counts as a match.
        </span>
      </div>
    </div>
  );
}

function ActiveFiltersInline(props: { q: SearchQuery; state?: string; places: Map<string, Place> }) {
  return <ActiveFilters {...props} inline />;
}

/** Keep the rest of the query when a form changes one part of it. */
function hidden(q: SearchQuery, omit: (keyof SearchQuery)[]) {
  return Object.entries(q).map(([k, v]) =>
    !omit.includes(k as keyof SearchQuery) && v !== undefined && v !== "" ? <input key={k} type="hidden" name={k} value={String(v)} /> : null,
  );
}

function FilterBar({ q, states, state }: { q: SearchQuery; states: string[]; state?: string }) {
  const moreCount = [q.minKva, q.pollution, q.minLevel, q.postedBy, q.cluster].filter(Boolean).length;
  return (
    <div className="no-scrollbar sticky top-16 z-30 flex items-center gap-2 overflow-x-auto border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-xl sm:px-6 lg:overflow-visible">
      {/* The brief is its own form: submitting it always re-reads the text. */}
      <form action="/search" role="search" className="relative shrink-0 lg:min-w-48 lg:shrink lg:basis-[26rem]">
        {q.view && <input type="hidden" name="view" value={q.view} />}
        <Sparkles className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-accent" aria-hidden />
        <label htmlFor="f-brief" className="sr-only">Describe what you need</label>
        <input
          id="f-brief"
          name="brief"
          defaultValue={q.brief ?? q.q}
          placeholder="Describe what you need: 50,000 sq ft near Chennai, orange category…"
          className="h-10 w-64 rounded-lg border border-line-strong bg-paper pr-3 pl-9 text-sm focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none lg:w-full"
        />
      </form>
      <form action="/search" className="flex shrink-0 items-center gap-2">
        {/* Pills refine the criteria; the brief context rides along. */}
        {(["view", "sort", "q", "brief", "fit", "near", "within", "maxHwKm", "ready"] as const).map((k) =>
          q[k] !== undefined && q[k] !== "" ? <input key={k} type="hidden" name={k} value={String(q[k])} /> : null,
        )}

        <Pop label={q.deal ? DEAL_TYPES[q.deal] : "Buy or lease"} active={!!q.deal} autoApply>
          <Radios name="deal" value={q.deal} options={Object.entries(DEAL_TYPES)} any="Any" />
        </Pop>
        <Pop label={q.asset ? ASSET_TYPES[q.asset].label : "Property type"} active={!!q.asset} autoApply>
          <Radios name="asset" value={q.asset} options={Object.entries(ASSET_TYPES).map(([k, v]) => [k, v.plural])} any="All types" />
        </Pop>
        <Pop label={state ?? "State"} active={!!state} autoApply>
          <label className="label" htmlFor="f-state">State</label>
          <select id="f-state" name="state" defaultValue={state ?? ""} className="field">
            <option value="">All of India</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Pop>
        <Pop label={q.minSqft || q.maxSqft ? sizeLabel(q) : "Size"} active={!!(q.minSqft || q.maxSqft)}>
          <span className="label">Size in sq ft</span>
          <div className="grid grid-cols-2 gap-2">
            <input name="minSqft" aria-label="Minimum sq ft" defaultValue={q.minSqft} inputMode="numeric" className="field" placeholder="Min" />
            <input name="maxSqft" aria-label="Maximum sq ft" defaultValue={q.maxSqft} inputMode="numeric" className="field" placeholder="Max" />
          </div>
          <p className="mt-2 text-xs text-muted">1 acre = 43,560 sq ft</p>
        </Pop>
        <Pop label={q.maxBudget ? (BUDGETS.find(([v]) => Number(v) === q.maxBudget)?.[1] ?? "Budget") : "Budget"} active={!!q.maxBudget} autoApply>
          <Radios name="maxBudget" value={q.maxBudget ? String(q.maxBudget) : undefined} options={BUDGETS} any="Any budget" />
          <p className="mt-2 text-xs text-muted">Total price for sale, monthly rent for lease. Listings without a price are left out.</p>
        </Pop>
        <Pop
          label={
            <>
              <SlidersHorizontal className="size-4" aria-hidden /> More{moreCount ? ` · ${moreCount}` : ""}
            </>
          }
          active={moreCount > 0}
          wide
          align="right"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className="label">Sanctioned power</span>
              <Radios name="minKva" value={q.minKva ? String(q.minKva) : undefined} options={KVA} any="Any" />
            </div>
            <div>
              <span className="label">Allows pollution category</span>
              <Radios name="pollution" value={q.pollution} options={POLLUTION} any="Any" />
            </div>
            <div>
              <span className="label">Verification</span>
              <Radios name="minLevel" value={q.minLevel ? String(q.minLevel) : undefined} options={LEVELS} any="All listings" />
            </div>
            <div>
              <span className="label">Posted by</span>
              <Radios name="postedBy" value={q.postedBy} options={Object.entries(POSTED_BY)} any="Anyone" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="f-cluster">Launch cluster</label>
              <select id="f-cluster" name="cluster" defaultValue={q.cluster ?? ""} className="field">
                <option value="">All clusters</option>
                {CLUSTERS.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </Pop>
        <button className="btn-ghost h-10 shrink-0">Apply</button>
      </form>
      <Link href={`/requirement?${toSearchParams({ cluster: q.cluster, asset: q.asset, deal: q.deal })}`} className="btn-primary ml-auto h-10 shrink-0">
        <BellRing className="size-4" aria-hidden /> Save search
      </Link>
    </div>
  );
}

/**
 * Pill that opens a popover (a <details>, so it works without JS). Every popover has an Apply that submits the whole bar.
 * `autoApply`: a single-choice popover applies as soon as an option is picked (see PopoverCloser).
 */
function Pop({
  label,
  active,
  children,
  wide = false,
  align = "left",
  autoApply = false,
}: {
  label: React.ReactNode;
  active?: boolean;
  children: React.ReactNode;
  wide?: boolean;
  align?: "left" | "right";
  autoApply?: boolean;
}) {
  return (
    <details data-popover="" data-autoapply={autoApply ? "" : undefined} className="group relative shrink-0">
      <summary className={`pill h-10 cursor-pointer select-none ${active ? "pill-on" : ""}`}>
        {label}
        <ChevronDown className="size-4 opacity-60 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div
        className={`fixed inset-x-4 top-36 z-40 max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-paper p-4 shadow-[var(--shadow-pop)] lg:absolute lg:inset-x-auto lg:top-12 ${align === "right" ? "lg:right-0" : "lg:left-0"} ${wide ? "lg:w-[520px]" : "lg:w-72"}`}
      >
        {children}
        <div className="mt-4 flex justify-end border-t border-line pt-3">
          <button className="btn-primary py-2">Apply</button>
        </div>
      </div>
    </details>
  );
}

function Radios({ name, value, options, any }: { name: string; value?: string; options: [string, string][]; any: string }) {
  return (
    <div className="grid gap-0.5">
      {[["", any] as [string, string], ...options].map(([v, l]) => (
        <label key={v || "any"} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-sand has-checked:font-semibold">
          <input type="radio" name={name} value={v} defaultChecked={(value ?? "") === v} className="size-4 accent-ink" />
          {l}
        </label>
      ))}
    </div>
  );
}

function sizeLabel(q: SearchQuery) {
  const t = sizeText(q.minSqft, q.maxSqft);
  return t[0].toUpperCase() + t.slice(1);
}

function ActiveFilters({ q, state, places, inline = false }: { q: SearchQuery; state?: string; places?: Map<string, Place>; inline?: boolean }) {
  const chips: [keyof SearchQuery, string][] = [];
  if (q.q) chips.push(["q", `“${q.q}”`]);
  if (q.deal) chips.push(["deal", DEAL_TYPES[q.deal]]);
  if (q.asset) chips.push(["asset", ASSET_TYPES[q.asset].plural]);
  if (state) chips.push(["state", state]);
  if (q.cluster) chips.push(["cluster", clusterBySlug(q.cluster)?.name ?? q.cluster]);
  if (q.minSqft || q.maxSqft) chips.push(["minSqft", sizeLabel(q)]);
  if (q.maxBudget) chips.push(["maxBudget", BUDGETS.find(([v]) => Number(v) === q.maxBudget)?.[1] ?? "Budget"]);
  if (q.minKva) chips.push(["minKva", `${q.minKva}+ kVA`]);
  if (q.pollution) chips.push(["pollution", `${q.pollution[0].toUpperCase()}${q.pollution.slice(1)} category`]);
  if (q.minLevel) chips.push(["minLevel", LEVELS.find(([v]) => Number(v) === q.minLevel)?.[1] ?? "Verified"]);
  if (q.postedBy) chips.push(["postedBy", `By ${POSTED_BY[q.postedBy].toLowerCase()}`]);
  if (q.near) chips.push(["near", `Within ${q.within ?? 40} km of ${places?.get(q.near)?.label ?? q.near}`]);
  if (q.maxHwKm) chips.push(["maxHwKm", `≤ ${q.maxHwKm} km to highway`]);
  if (q.ready) chips.push(["ready", "Ready to move"]);
  if (!chips.length) return null;
  const without = (k: keyof SearchQuery) => {
    const next: SearchQuery = { ...q, [k]: undefined, page: undefined };
    if (k === "minSqft") next.maxSqft = undefined;
    if (k === "near") next.within = undefined;
    return `/search?${toSearchParams(next)}`;
  };
  return (
    <div className={inline ? "contents" : "mb-5 flex flex-wrap items-center gap-2"}>
      {chips.map(([k, label]) => (
        <Link key={k} href={without(k)} className={`chip border py-1.5 pr-2 text-ink hover:border-ink/40 ${inline ? "border-accent/30 bg-paper" : "border-line-strong bg-sand"}`} aria-label={`Remove ${label}`}>
          {label} <X className="size-3.5" aria-hidden />
        </Link>
      ))}
      <Link href={q.view ? `/search?view=${q.view}` : "/search"} className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
        {inline ? "Start over" : "Clear all"}
      </Link>
    </div>
  );
}

function Pager({ q, page, pages }: { q: SearchQuery; page: number; pages: number }) {
  if (pages <= 1) return null;
  const href = (p: number) => `/search?${toSearchParams({ ...q, page: p > 1 ? p : undefined })}`;
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return (
    <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link href={href(page - 1)} className="btn-ghost py-2">Previous</Link>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={`grid size-10 place-items-center rounded-full text-sm font-semibold ${n === page ? "bg-ink text-white" : "text-ink/70 hover:bg-sand hover:text-ink"}`}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn-ghost py-2">Next</Link>}
    </nav>
  );
}

/** The saved-search equivalent, routed to the requirement desk so a person follows up on WhatsApp. */
function AlertCta({ q }: { q: SearchQuery }) {
  const params = new URLSearchParams();
  if (q.cluster) params.set("cluster", q.cluster);
  if (q.asset) params.set("asset", q.asset);
  if (q.deal) params.set("deal", q.deal);
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] bg-sand p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white">
          <BellRing className="size-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold">Get new matches on WhatsApp</p>
          <p className="text-sm text-muted">Tell us the requirement once. We send new and off-market options as they come in.</p>
        </div>
      </div>
      <Link href={`/requirement${params.size ? `?${params}` : ""}`} className="btn-primary">Set up alerts</Link>
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div className="container-x grid gap-8 py-20 lg:grid-cols-[1fr_42%]">
      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] bg-sand" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-sand" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-sand" />
          </div>
        ))}
      </div>
      <div className="hidden h-[70vh] animate-pulse rounded-[var(--radius-card)] bg-sand lg:block" />
    </div>
  );
}
