import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { clusterBySlug } from "@/lib/constants";
import { paginate } from "@/lib/search";
import { getParks, getPublishedListings } from "@/lib/store";
import { PollutionChips } from "@/components/badges";
import { PropertyCover } from "@/components/property-photos";

export const metadata: Metadata = {
  title: "Industrial parks in India",
  description: "Industrial and logistics parks across India with amenities, permitted pollution categories, connectivity and plots available.",
};

export default function ParksPage({ searchParams }: PageProps<"/parks">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Industrial parks</h1>
      <p className="mt-2 max-w-2xl text-muted">Parks with ready infrastructure (power, roads, effluent treatment) and the plots and sheds available inside them.</p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-ink/5" />}>
        <ParkGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ParkGrid({ searchParams }: { searchParams: PageProps<"/parks">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const [parks, listings] = await Promise.all([getParks(), getPublishedListings()]);

  const counts = new Map<string, number>();
  for (const p of parks) counts.set(p.state, (counts.get(p.state) ?? 0) + 1);
  const states = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const wanted = one(sp.state)?.toLowerCase();
  const state = states.find(([s]) => s.toLowerCase() === wanted)?.[0];

  const units = new Map<string, number>();
  for (const l of listings) if (l.parkId) units.set(l.parkId, (units.get(l.parkId) ?? 0) + 1);

  const filtered = parks
    .filter((p) => !state || p.state === state)
    .sort((a, b) => Number(!!b.photos?.length) - Number(!!a.photos?.length) || a.name.localeCompare(b.name));
  const { items, page, pages } = paginate(filtered, Number(one(sp.page)) || 1);
  const href = (s?: string, p?: number) => {
    const q = new URLSearchParams();
    if (s) q.set("state", s);
    if (p && p > 1) q.set("page", String(p));
    return `/parks${q.size ? `?${q}` : ""}`;
  };

  return (
    <>
      <nav aria-label="Filter by state" className="mt-6 flex flex-wrap gap-2">
        <Link href={href()} aria-current={!state ? "page" : undefined} className={`chip ${!state ? "bg-navy text-white" : "bg-paper ring-1 ring-line hover:ring-navy/40"}`}>
          All India · {parks.length.toLocaleString("en-IN")}
        </Link>
        {states.map(([s, n]) => (
          <Link key={s} href={href(s)} aria-current={state === s ? "page" : undefined} className={`chip ${state === s ? "bg-navy text-white" : "bg-paper ring-1 ring-line hover:ring-navy/40"}`}>
            {s} · {n}
          </Link>
        ))}
      </nav>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => {
          const n = units.get(p.id) ?? 0;
          const cluster = clusterBySlug(p.clusterSlug);
          return (
            <Link key={p.id} href={`/parks/${p.slug}`} className="card flex flex-col overflow-hidden hover:border-navy/40">
              <PropertyCover photos={p.photos} type="park_plot" title={p.name} className="aspect-[16/9]" sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {[cluster?.name ?? p.city, p.state].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="mt-1 line-clamp-2 text-lg font-semibold leading-snug">{p.name}</h2>
                </div>
                <p className="line-clamp-3 text-sm text-muted">{p.description}</p>
                <p className="text-sm">
                  <span className="text-muted">{p.parkTypes.join(", ")}</span>
                  {p.totalAcres ? <span className="text-muted"> · {p.totalAcres.toLocaleString("en-IN")} acres</span> : null}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                  <PollutionChips allowed={p.pollutionAllowed} />
                  <span className="shrink-0 text-sm font-semibold text-navy">{n ? `${n} available →` : "View park →"}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={href(state, page - 1)} className="btn-ghost py-2">Previous</Link>}
          <span className="text-muted">Page {page} of {pages}</span>
          {page < pages && <Link href={href(state, page + 1)} className="btn-ghost py-2">Next</Link>}
        </nav>
      )}
    </>
  );
}
