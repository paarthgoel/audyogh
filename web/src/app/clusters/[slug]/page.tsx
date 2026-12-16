import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ASSET_TYPES, CLUSTERS, clusterBySlug } from "@/lib/constants";
import { inr, normalisedRates, priceLabel } from "@/lib/format";
import { getProof, getPublishedListings, proofLines } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";
import { filterListings } from "@/lib/search";
import { ListingMap } from "@/components/listing-map";
import { RequirementForm } from "@/components/requirement-form";

/** Cluster landing pages are the SEO backbone: "industrial land in Chakan", "warehouse in Bhiwandi". */
export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/clusters/[slug]">): Promise<Metadata> {
  const c = clusterBySlug((await params).slug);
  if (!c) return { title: "Cluster not found" };
  return {
    title: `Industrial land, sheds & warehouses in ${c.name}`,
    description: `Verified industrial property in ${c.name}, ${c.state}: land, factory sheds, warehouses and park plots with prices, power and CLU details. ${c.blurb}`,
    alternates: { canonical: `/clusters/${c.slug}` },
  };
}

export default function ClusterPage({ params }: PageProps<"/clusters/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse px-6 py-10"><div className="h-full rounded-2xl bg-ink/5" /></div>}>
      <Cluster params={params} />
    </Suspense>
  );
}

async function Cluster({ params }: { params: PageProps<"/clusters/[slug]">["params"] }) {
  const c = clusterBySlug((await params).slug);
  if (!c) notFound();
  const listings = (await getPublishedListings()).filter((l) => l.clusterSlug === c.slug);
  const proof = await getProof(listings.map((l) => l.id));

  // Live rate snapshot from listed asking prices — the seed of the quarterly Audyogh Rate Index (PRD P2).
  // Listings without a published price (most migrated projects) are left out of the snapshot.
  const rates = listings.map((l) => ({ l, r: normalisedRates(l) }));
  const leaseRates = rates.flatMap(({ r }) => (r?.kind === "lease" ? [r.perSqftMonth] : []));
  const landRates = rates.flatMap(({ l, r }) => (r?.kind === "sale" && l.assetType === "land" && r.perAcre ? [r.perAcre] : []));
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : undefined;
  };
  const leaseMedian = median(leaseRates);
  const landMedian = median(landRates);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{c.state}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Industrial property in {c.name}</h1>
      <p className="mt-3 max-w-3xl text-lg text-muted">{c.blurb}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-muted">Live listings</p>
          <p className="text-3xl font-bold">{listings.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted">Median asking rent</p>
          <p className="text-3xl font-bold">{leaseMedian ? `₹${leaseMedian}/sq ft/mo` : "—"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted">Median asking land price</p>
          <p className="text-3xl font-bold">{landMedian ? `${inr(landMedian)}/acre` : "—"}</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">From current asking prices on Audyogh ({listings.length} listings). Not transaction prices.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {Object.entries(ASSET_TYPES).map(([k, v]) => (
          <Link key={k} href={`/search?cluster=${c.slug}&asset=${k}`} className="chip border border-line bg-paper px-3 py-1.5 hover:border-ink/30">
            {v.plural} in {c.name.split(" – ").pop()}
          </Link>
        ))}
      </div>

      {listings.length > 0 && (
        <>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filterListings(listings, {}).slice(0, 12).map((l) => <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} />)}
          </div>
          {listings.length > 12 && (
            <p className="mt-6 text-center">
              <Link href={`/search?cluster=${c.slug}`} className="btn-ghost">See all {listings.length} properties in {c.name}</Link>
            </p>
          )}
          <ListingMap className="mt-10 h-96" pins={listings.map((l) => ({ id: l.id, slug: l.slug, title: l.title, price: priceLabel(l), lat: l.lat, lng: l.lng }))} />
        </>
      )}

      <section className="card mt-12 p-6 md:p-8">
        <h2 className="text-2xl font-bold tracking-tight">Looking in {c.name}?</h2>
        <p className="mb-6 mt-1 text-muted">Tell us your requirement and we&apos;ll bring you listed and off-market options from local brokers.</p>
        <RequirementForm defaults={{ cluster: c.slug }} />
      </section>
    </div>
  );
}
