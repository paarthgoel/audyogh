import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeIndianRupee, FileCheck2, Gauge, Link2, MessageCircle, Search } from "lucide-react";
import { ASSET_TYPES, CLUSTERS, DEAL_TYPES } from "@/lib/constants";
import { getProof, getPublishedListings, proofLines } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden>
          <svg className="h-full w-full">
            <defs>
              <pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M44 0H0V44" fill="none" stroke="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 md:pb-24 md:pt-20">
          <p className="eyebrow text-[#ffb08a]">India&apos;s industrial property marketplace</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            Industrial land, sheds &amp; warehouses — with the price and paperwork upfront.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/75">
            Industrial parks, plots and sheds across India, with sanctioned power, land-use status and exactly what we&apos;ve verified.
            Search yourself, or tell us what you need and get matching options on WhatsApp.
          </p>

          <form action="/search" className="mt-9 grid max-w-4xl gap-2 rounded-2xl bg-paper p-2 text-ink shadow-2xl sm:grid-cols-[1fr_1fr_1fr_auto]">
            <label className="sr-only" htmlFor="h-asset">Property type</label>
            <select id="h-asset" name="asset" className="field border-0 bg-sand" defaultValue="">
              <option value="">All property types</option>
              {Object.entries(ASSET_TYPES).map(([k, v]) => (
                <option key={k} value={k}>{v.plural}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="h-cluster">Location</label>
            <select id="h-cluster" name="cluster" className="field border-0 bg-sand" defaultValue="">
              <option value="">All clusters</option>
              {CLUSTERS.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="h-deal">Deal</label>
            <select id="h-deal" name="deal" className="field border-0 bg-sand" defaultValue="">
              <option value="">Buy or lease</option>
              {Object.entries(DEAL_TYPES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <button className="btn-primary px-6">
              <Search className="size-4" aria-hidden /> Search
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
            <Link href="/requirement" className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline">
              <MessageCircle className="size-4 text-[#ffb08a]" aria-hidden /> Don&apos;t want to search? Get options on WhatsApp in 48 h
            </Link>
            <Suspense fallback={null}>
              <HeroStats />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { Icon: BadgeIndianRupee, title: "Prices you can compare", body: "Total, ₹/sq ft and ₹/acre, or rent per sq ft per month with lock-in and escalation. New listings must carry a price; we get current rate sheets for older projects on request." },
            { Icon: Gauge, title: "Specs plant heads ask for", body: "Sanctioned kVA, road width, clear height, docks, pollution category and CLU status — filterable, not buried in a PDF." },
            { Icon: FileCheck2, title: "Verification you can see", body: "We show which checks passed and when: KYC, title and encumbrance, land use, and dated site visits." },
          ].map(({ Icon, title, body }) => (
            <div key={title} className="card p-6">
              <Icon className="size-7 text-accent" aria-hidden />
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={<SectionSkeleton />}>
        <TrendingListings />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <ClusterGrid />
      </Suspense>

      <Suspense fallback={null}>
        <StateGrid />
      </Suspense>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-ink p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <p className="eyebrow text-[#ffb08a]">For brokers &amp; developers</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Your inventory, one link. Always up to date.</h2>
            <p className="mt-4 text-white/70">
              Get a verified storefront at <span className="font-mono text-white">audyogh.com/b/your-name</span>. Share it with clients on
              WhatsApp, update stock in seconds, and see who&apos;s interested. Every enquiry from your link is credited to you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/signup?type=broker" className="btn-primary">Create your free storefront</Link>
              <Link href="/b/sahyadri-realty" className="btn border border-white/25 text-white hover:bg-white/10">See an example</Link>
            </div>
          </div>
          <ul className="space-y-4">
            {[
              ["Personal link", "One URL for all your listings — no more weekly PDFs."],
              ["Real social proof", "“14 businesses interested” on your listings, counted per browser, never inflated."],
              ["Leads credited to you", "Enquiries via your link or ?ref tag go to your dashboard."],
              ["Verified badge", "KYC and RERA checks make clients trust you faster."],
            ].map(([t, b]) => (
              <li key={t} className="flex gap-3">
                <Link2 className="mt-0.5 size-5 shrink-0 text-[#ffb08a]" aria-hidden />
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-white/65">{b}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

async function HeroStats() {
  const listings = await getPublishedListings();
  const parks = new Set(listings.map((l) => l.parkId).filter(Boolean)).size;
  const states = new Set(listings.map((l) => l.state)).size;
  const verified = listings.filter((l) => l.verification.level >= 2).length;
  return (
    <span>
      {listings.length.toLocaleString("en-IN")} properties · {parks.toLocaleString("en-IN")} industrial parks · {states} states
      {verified ? ` · ${verified} document- or site-verified` : ""}
    </span>
  );
}

async function StateGrid() {
  const listings = await getPublishedListings();
  const counts = new Map<string, number>();
  for (const l of listings) counts.set(l.state, (counts.get(l.state) ?? 0) + 1);
  const states = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (states.length < 2) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <SectionHead title="Browse by state" sub="Industrial parks, land and sheds across India." href="/parks" />
      <div className="flex flex-wrap gap-2">
        {states.map(([s, n]) => (
          <Link key={s} href={`/search?state=${encodeURIComponent(s)}`} className="chip bg-paper px-3.5 py-2 text-sm ring-1 ring-line hover:ring-navy/40">
            <span className="font-semibold text-ink">{s}</span> <span className="text-muted">{n.toLocaleString("en-IN")}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

async function TrendingListings() {
  const listings = await getPublishedListings();
  const proof = await getProof(listings.map((l) => l.id));
  const top = [...listings]
    .sort((a, b) => proof[b.id].interestedWeek - proof[a.id].interestedWeek || Number(!!b.photos?.length) - Number(!!a.photos?.length) || b.refreshedAt.localeCompare(a.refreshedAt))
    .slice(0, 6);
  // Only call it "in demand" when real interest backs it up.
  const demand = top.some((l) => proof[l.id].interestedWeek > 0);
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHead
        title={demand ? "In demand this week" : "Recently updated"}
        sub={demand ? "Ranked by businesses who marked interest in the last 7 days." : "Projects with the latest information from developers."}
        href="/search?sort=relevance"
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {top.map((l) => (
          <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} />
        ))}
      </div>
    </section>
  );
}

async function ClusterGrid() {
  const listings = await getPublishedListings();
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHead title="Browse by cluster" sub="Launch clusters, chosen for manufacturing and warehousing demand." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {CLUSTERS.map((c) => {
          const n = listings.filter((l) => l.clusterSlug === c.slug).length;
          return (
            <Link key={c.slug} href={`/clusters/${c.slug}`} className="card group p-5 hover:border-navy/40">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{c.state}</p>
              <h3 className="mt-1 font-semibold text-ink">{c.name}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted">{c.blurb}</p>
              <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy">
                {n} listing{n === 1 ? "" : "s"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function SectionHead({ title, sub, href }: { title: string; sub?: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-navy hover:underline sm:inline-flex">
          View all <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 h-7 w-56 animate-pulse rounded bg-ink/10" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-80 animate-pulse bg-ink/5" />
        ))}
      </div>
    </div>
  );
}
