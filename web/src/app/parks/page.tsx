import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { clusterBySlug } from "@/lib/constants";
import { getParks, getPublishedListings } from "@/lib/store";
import { PollutionChips } from "@/components/badges";

export const metadata: Metadata = {
  title: "Industrial parks in India",
  description: "Industrial and logistics parks with amenities, permitted pollution categories, incentives and live plots or sheds available.",
};

export default function ParksPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Industrial parks</h1>
      <p className="mt-2 max-w-2xl text-muted">Parks with ready infrastructure — power, roads, effluent treatment — and the units currently available inside them.</p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-ink/5" />}>
        <ParkGrid />
      </Suspense>
    </div>
  );
}

async function ParkGrid() {
  const [parks, listings] = await Promise.all([getParks(), getPublishedListings()]);
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {parks.map((p) => {
        const units = listings.filter((l) => l.parkId === p.id).length;
        return (
          <Link key={p.id} href={`/parks/${p.slug}`} className="card space-y-3 p-6 hover:border-navy/40">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">{clusterBySlug(p.clusterSlug)?.name} · {p.ownership.toUpperCase()}</p>
                <h2 className="mt-1 text-xl font-semibold">{p.name}</h2>
              </div>
              <span className="chip bg-navy-50 text-navy">{p.totalAcres} acres</span>
            </div>
            <p className="text-sm text-muted">{p.description}</p>
            <p className="text-sm"><span className="text-muted">Sectors:</span> {p.parkTypes.join(", ")}</p>
            <div className="flex items-center justify-between">
              <PollutionChips allowed={p.pollutionAllowed} />
              <span className="text-sm font-semibold text-navy">{units} unit{units === 1 ? "" : "s"} available →</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
