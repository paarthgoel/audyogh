import type { Metadata } from "next";
import { SafeImage } from "@/components/safe-image";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Factory,
  FileCheck2,
  Gauge,
  LandPlot,
  MessageCircle,
  Search,
  Store,
  Warehouse,
  Wrench,
} from "lucide-react";
import { ASSET_TYPES, CLUSTERS } from "@/lib/constants";
import { FEATURED_PARK_SLUGS, HERO_PHOTO } from "@/lib/editorial";
import type { AssetType } from "@/lib/types";
import { getParks, getProof, getPublishedListings, proofLines } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";
import { PropertyCover } from "@/components/property-photos";

/** The home page's preferred address, so www and vercel.app copies don't compete in Google. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

const TYPE_ICON: Record<AssetType, typeof Factory> = {
  land: LandPlot,
  shed: Factory,
  warehouse: Warehouse,
  park_plot: Building2,
  built_to_suit: Wrench,
};

export default function Home() {
  return (
    <>
      <Hero />

      <Suspense fallback={<RailSkeleton />}>
        <FeaturedParks />
      </Suspense>

      <section className="container-x py-16">
        <SectionHead title="What are you looking for?" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(ASSET_TYPES) as AssetType[]).map((k) => {
            const Icon = TYPE_ICON[k];
            return (
              <Link key={k} href={`/search?asset=${k}`} className="group flex flex-col justify-between gap-8 rounded-[var(--radius-card)] border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-[var(--shadow-lift)]">
                <Icon className="size-7 text-ink" strokeWidth={1.5} aria-hidden />
                <span className="flex items-end justify-between gap-2">
                  <span className="font-semibold leading-tight">{ASSET_TYPES[k].plural}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <Suspense fallback={<RailSkeleton />}>
        <Latest />
      </Suspense>

      <Suspense fallback={null}>
        <StateGrid />
      </Suspense>

      <RequirementTool />

      <section className="container-x py-16">
        <div className="grid overflow-hidden rounded-[28px] bg-ink text-white lg:grid-cols-2">
          <div className="p-8 md:p-14">
            <p className="text-sm font-semibold text-accent">For brokers & developers</p>
            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">Your inventory, one link. Always up to date.</h2>
            <p className="mt-4 max-w-md text-white/70">
              A verified storefront at <span className="font-mono text-white">audyogh.ai/b/your-name</span>. Share it on WhatsApp, update stock in seconds, and see who&apos;s interested. Enquiries from your link are credited to you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup?type=broker" className="btn-primary px-5 py-3">Create your free storefront</Link>
              <Link href="/brokers" className="btn border border-white/20 px-5 py-3 text-white hover:bg-white/10">Meet the brokers</Link>
            </div>
          </div>
          <ul className="grid gap-px bg-white/10 sm:grid-cols-2">
            {[
              ["Personal link", "One URL for all your listings. No more weekly PDFs."],
              ["Real social proof", "Interest is counted per browser and never inflated."],
              ["Leads credited to you", "Enquiries via your link land in your dashboard."],
              ["Verified badge", "KYC and RERA checks win client trust faster."],
            ].map(([t, b]) => (
              <li key={t} className="bg-ink p-8">
                <Store className="size-5 text-accent" aria-hidden />
                <p className="mt-4 font-semibold">{t}</p>
                <p className="mt-1 text-sm text-white/60">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x pb-8">
        <SectionHead title="Market guides" sub="Asking rents, land prices and live inventory in India's busiest manufacturing corridors." />
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:px-0">
          {CLUSTERS.map((c) => (
            <Link key={c.slug} href={`/clusters/${c.slug}`} className="group w-64 shrink-0 snap-start rounded-[var(--radius-card)] bg-sand p-5 transition-colors hover:bg-navy-50 sm:w-auto">
              <p className="text-xs font-medium text-muted">{c.state}</p>
              <p className="mt-1 font-semibold">{c.name}</p>
              <p className="mt-2 line-clamp-2 text-sm text-muted">{c.blurb}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                Read guide <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <SafeImage src={HERO_PHOTO.src} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/40 to-transparent" />

      <div className="container-x flex min-h-[460px] flex-col justify-center py-16 md:min-h-[540px]">
        <h1 className="max-w-3xl animate-fade-up text-5xl leading-[1.02] font-bold sm:text-6xl md:text-7xl">
          Land. Sheds.
          <br />
          Warehouses. Parks.
        </h1>

        <form action="/search" role="search" className="mt-8 flex w-full max-w-xl items-center rounded-xl bg-paper text-ink shadow-[var(--shadow-pop)] focus-within:ring-2 focus-within:ring-accent">
          <label htmlFor="h-q" className="sr-only">Describe what you need, or search by city, park or developer</label>
          <input id="h-q" name="brief" placeholder="5 acres near Sanand, orange category, near highway" className="h-16 min-w-0 flex-1 rounded-xl bg-transparent pr-2 pl-5 text-base placeholder:text-muted focus:outline-none sm:text-lg" />
          <button className="mr-2 grid size-12 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:bg-sand" aria-label="Search">
            <Search className="size-6" strokeWidth={2.25} aria-hidden />
          </button>
        </form>

        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
          Try:
          {["40–60k sq ft shed near Chennai, 750 kVA", "plot in an industrial park near Pune, red category", "10 acres near Vadodara, ready"].map((ex) => (
            <Link key={ex} href={`/search?brief=${encodeURIComponent(ex)}`} className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
              {ex}
            </Link>
          ))}
        </p>

        <Suspense fallback={<p className="mt-5 h-5" />}>
          <HeroStats />
        </Suspense>
      </div>

      {/* Shown only while the photo is on the page: SafeImage removes the img if it fails to load. */}
      <Link href={HERO_PHOTO.href} className="absolute right-4 bottom-3 hidden text-xs text-white/70 hover:text-white md:[img~&]:inline">
        Pictured: {HERO_PHOTO.caption}
      </Link>
    </section>
  );
}

async function HeroStats() {
  const listings = await getPublishedListings();
  const parks = new Set(listings.map((l) => l.parkId).filter(Boolean)).size;
  const states = new Set(listings.map((l) => l.state)).size;
  return (
    <p className="mt-5 text-sm font-medium text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
      {listings.length.toLocaleString("en-IN")} properties · {parks.toLocaleString("en-IN")} industrial parks · {states} states, with power, land use and what&apos;s been verified.
    </p>
  );
}

/** The BuyAbility-style tool: answer four questions, get a shortlist. Feeds the requirement desk. */
function RequirementTool() {
  return (
    <section className="container-x py-16">
      <h2 className="text-2xl md:text-3xl">Find space that fits your plant</h2>
      <p className="mt-1 text-muted">Answer four questions. Our desk sends matching listed and off-market options on WhatsApp within 48 hours.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <form action="/requirement" className="flex flex-col gap-4 rounded-[var(--radius-card)] p-6 ring-1 ring-line">
          <p className="flex items-center gap-2 font-semibold"><MessageCircle className="size-5 text-accent" aria-hidden /> Audyogh requirement desk</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rt-deal" className="label">Buy or lease</label>
              <select id="rt-deal" name="deal" className="field" defaultValue="">
                <option value="">Either</option>
                <option value="sale">Buy</option>
                <option value="lease">Lease</option>
              </select>
            </div>
            <div>
              <label htmlFor="rt-asset" className="label">Property type</label>
              <select id="rt-asset" name="asset" className="field" defaultValue="">
                <option value="">Any</option>
                {Object.entries(ASSET_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label htmlFor="rt-cluster" className="label">Where</label>
              <select id="rt-cluster" name="cluster" className="field" defaultValue="">
                <option value="">Anywhere in India</option>
                {CLUSTERS.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <button className="btn-primary mt-auto h-12 text-base">Get my shortlist</button>
        </form>
        <ul className="grid gap-4 sm:grid-cols-2">
          {[
            [BadgeCheck, "Verification you can see", "Each listing shows which checks passed and when: KYC, title, land use and dated site visits."],
            [Gauge, "The specs plant heads ask for", "Sanctioned kVA, road width, clear height, docks, pollution category and CLU status."],
            [FileCheck2, "Prices you can compare", "Total, ₹/sq ft and ₹/acre side by side, or rent per sq ft per month."],
            [MessageCircle, "People who pick up the phone", "A desk that knows each corridor, on WhatsApp, in your language."],
          ].map(([Icon, t, b]) => {
            const I = Icon as typeof Gauge;
            return (
              <li key={t as string} className="rounded-[var(--radius-card)] bg-sand p-6">
                <I className="size-6 text-accent" aria-hidden />
                <h3 className="mt-4 font-semibold">{t as string}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{b as string}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

async function FeaturedParks() {
  const [parks, listings] = await Promise.all([getParks(), getPublishedListings()]);
  const bySlug = new Map(parks.map((p) => [p.slug, p]));
  const featured = FEATURED_PARK_SLUGS.map((s) => bySlug.get(s)).filter((p) => p !== undefined);
  const list = featured.length >= 4 ? featured : parks.filter((p) => p.photos?.length).slice(0, 8);
  if (!list.length) return null;
  const units = new Map<string, number>();
  for (const l of listings) if (l.parkId) units.set(l.parkId, (units.get(l.parkId) ?? 0) + 1);
  return (
    <section className="container-x pt-16">
      <SectionHead title="Industrial parks with room to grow" href="/parks" cta="All parks" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {list.map((p) => (
          <Link key={p.id} href={`/parks/${p.slug}`} className="group relative w-[300px] shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] sm:w-[340px]">
            <PropertyCover photos={p.photos} type="park_plot" title={p.name} className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.04]" sizes="340px" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs font-medium text-white/70">{[p.city, p.state].filter(Boolean).join(", ")}</p>
              <h3 className="mt-1 line-clamp-2 text-lg leading-snug font-semibold">{p.name}</h3>
              <p className="mt-2 text-sm text-white/75">
                {[p.totalAcres ? `${p.totalAcres.toLocaleString("en-IN")} acres` : null, p.parkTypes[0], units.get(p.id) ? `${units.get(p.id)} listed` : null].filter(Boolean).join(" · ")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

async function Latest() {
  const listings = await getPublishedListings();
  const proof = await getProof(listings.map((l) => l.id));
  const top = [...listings]
    .sort((a, b) => proof[b.id].interestedWeek - proof[a.id].interestedWeek || Number(!!b.photos?.length) - Number(!!a.photos?.length) || b.refreshedAt.localeCompare(a.refreshedAt))
    .slice(0, 8);
  // Only call it "in demand" when real interest backs it up.
  const demand = top.some((l) => proof[l.id].interestedWeek > 0);
  return (
    <section className="container-x py-8">
      <SectionHead
       
        title={demand ? "In demand this week" : "Recently updated"}
        sub={demand ? "Ranked by businesses who marked interest in the last 7 days." : "Projects with the latest information from developers."}
        href="/search"
        cta="View all"
      />
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {top.map((l) => (
          <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} />
        ))}
      </div>
    </section>
  );
}

async function StateGrid() {
  const [listings, parks] = await Promise.all([getPublishedListings(), getParks()]);
  const counts = new Map<string, { listings: number; parks: number }>();
  for (const l of listings) counts.set(l.state, { listings: (counts.get(l.state)?.listings ?? 0) + 1, parks: counts.get(l.state)?.parks ?? 0 });
  for (const p of parks) if (counts.has(p.state)) counts.get(p.state)!.parks++;
  const states = [...counts.entries()].sort((a, b) => b[1].listings - a[1].listings);
  if (states.length < 2) return null;
  const [lead, rest] = [states.slice(0, 8), states.slice(8)];
  return (
    <section className="container-x py-16">
      <SectionHead title="Browse by state" href="/parks" cta="Park directory" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {lead.map(([s, c], i) => (
          <Link
            key={s}
            href={`/search?state=${encodeURIComponent(s)}`}
            className={`group relative overflow-hidden rounded-[var(--radius-card)] p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${i === 0 ? "bg-accent text-white md:col-span-2 md:row-span-2 md:p-8" : "bg-sand"}`}
          >
            <p className={`font-semibold ${i === 0 ? "text-2xl md:text-4xl" : "text-lg"}`}>{s}</p>
            <p className={`mt-1 text-sm ${i === 0 ? "text-white/80" : "text-muted"}`}>
              {c.listings.toLocaleString("en-IN")} properties · {c.parks.toLocaleString("en-IN")} parks
            </p>
            <ArrowUpRight className={`absolute top-5 right-5 size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${i === 0 ? "text-white" : "text-muted"}`} aria-hidden />
            {i === 0 && <p className="mt-10 max-w-xs text-sm text-white/85 md:mt-24">India&apos;s deepest industrial inventory on Audyogh, from GIDC estates to private logistics parks.</p>}
          </Link>
        ))}
      </div>
      {rest.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {rest.map(([s, c]) => (
            <Link key={s} href={`/search?state=${encodeURIComponent(s)}`} className="pill">
              {s} <span className="text-muted">{c.listings}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function SectionHead({ title, sub, href, cta = "View all" }: { title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl md:text-3xl">{title}</h2>
        {sub && <p className="mt-1 max-w-2xl text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="link hidden shrink-0 items-center gap-1 sm:inline-flex">
          {cta} <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function RailSkeleton() {
  return (
    <div className="container-x py-16">
      <div className="mb-8 h-8 w-72 animate-pulse rounded-lg bg-sand" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] w-[300px] shrink-0 animate-pulse rounded-[var(--radius-card)] bg-sand" />
        ))}
      </div>
    </div>
  );
}
