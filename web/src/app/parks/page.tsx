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
    <div className="container-x py-12">
      <p className="eyebrow">Directory</p>
      <h1 className="mt-2 text-3xl font-semibold md:text-5xl">Industrial parks in India</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Parks with ready infrastructure (power, roads, effluent treatment) and the plots and sheds available inside them.</p>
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
      <nav aria-label="Filter by state" className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={href()} aria-current={!state ? "page" : undefined} className={`pill shrink-0 ${!state ? "pill-on" : ""}`}>
          All India · {parks.length.toLocaleString("en-IN")}
        </Link>
        {states.map(([s, n]) => (
          <Link key={s} href={href(s)} aria-current={state === s ? "page" : undefined} className={`pill shrink-0 ${state === s ? "pill-on" : ""}`}>
            {s} · {n}
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => {
          const n = units.get(p.id) ?? 0;
          const cluster = clusterBySlug(p.clusterSlug);
          return (
            <Link key={p.id} href={`/parks/${p.slug}`} className="group flex flex-col">
              <div className="overflow-hidden rounded-[var(--radius-card)]">
                <PropertyCover photos={p.photos} type="park_plot" title={p.name} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]" sizes="(min-width: 1280px) 320px, (min-width: 640px) 50vw, 100vw" />
              </div>
              <div className="flex flex-1 flex-col gap-2 px-0.5 pt-3">
                <div>
                  <p className="text-xs font-medium text-muted">
                    {[cluster?.name ?? p.city, p.state].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="mt-0.5 line-clamp-2 font-semibold leading-snug group-hover:underline">{p.name}</h2>
                </div>
                <p className="line-clamp-2 text-sm text-muted">{p.description}</p>
                <p className="text-sm">
                  <span className="text-muted">{p.parkTypes.join(", ")}</span>
                  {p.totalAcres ? <span className="text-muted"> · {p.totalAcres.toLocaleString("en-IN")} acres</span> : null}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                  <PollutionChips allowed={p.pollutionAllowed} />
                  <span className="shrink-0 text-sm font-semibold text-ink">{n ? `${n} available →` : "View park →"}</span>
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
