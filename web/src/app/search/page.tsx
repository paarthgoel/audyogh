import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { List, Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { ASSET_TYPES, CLUSTERS, DEAL_TYPES, POSTED_BY, clusterBySlug } from "@/lib/constants";
import { priceLabel } from "@/lib/format";
import { filterListings, parseQuery, toSearchParams, type SearchQuery } from "@/lib/search";
import { getProof, getPublishedListings, proofLines } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { RequirementForm } from "@/components/requirement-form";

export const metadata: Metadata = {
  title: "Search industrial property",
  description: "Filter industrial land, sheds, warehouses and park plots by cluster, size, price, power and verification level.",
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink/5" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const q = parseQuery(await searchParams);
  const all = await getPublishedListings();
  const results = filterListings(all, q);
  const proof = await getProof(results.map((l) => l.id));
  const cluster = q.cluster ? clusterBySlug(q.cluster) : undefined;
  const heading = [q.asset ? ASSET_TYPES[q.asset].plural : "Industrial property", q.deal ? DEAL_TYPES[q.deal].toLowerCase() : null, cluster ? `in ${cluster.name}` : "in India"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <Filters q={q} />
      <div>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{heading}</h1>
            <p className="mt-1 text-sm text-muted">
              {results.length} {results.length === 1 ? "property" : "properties"} · verified listings first
            </p>
          </div>
          <div className="flex items-center gap-2">
            <form className="flex items-center gap-2">
              {Object.entries(q).map(([k, v]) => (k !== "sort" && v !== undefined ? <input key={k} type="hidden" name={k} value={String(v)} /> : null))}
              <label htmlFor="sort" className="sr-only">Sort</label>
              <select id="sort" name="sort" defaultValue={q.sort ?? "relevance"} className="field w-auto py-2">
                <option value="relevance">Verified first</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="size_desc">Largest first</option>
              </select>
              <button className="btn-ghost py-2">Sort</button>
            </form>
            <div className="flex rounded-full border border-line bg-paper p-0.5">
              <ViewLink q={q} view="list" label="List" Icon={List} />
              <ViewLink q={q} view="map" label="Map" Icon={MapIcon} />
            </div>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="card p-6 md:p-8">
            <h2 className="text-xl font-semibold">No exact matches yet — let us find it for you</h2>
            <p className="mb-6 mt-1 text-sm text-muted">
              Much industrial inventory is never listed publicly. Tell us your requirement and our team will WhatsApp you options from brokers and owners within 48 hours.
            </p>
            <RequirementForm defaults={{ cluster: q.cluster, asset: q.asset, deal: q.deal }} />
          </div>
        ) : q.view === "map" ? (
          <ListingMap
            className="h-[640px]"
            pins={results.map((l) => ({ id: l.id, slug: l.slug, title: l.title, price: priceLabel(l), lat: l.lat, lng: l.lng }))}
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((l) => (
                <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} />
              ))}
            </div>
            <div className="card mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <p className="font-semibold">Not quite right?</p>
                <p className="text-sm text-muted">Post your requirement — brokers and owners with off-market stock will respond.</p>
              </div>
              <Link href="/requirement" className="btn-dark">Post a requirement</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ViewLink({ q, view, label, Icon }: { q: SearchQuery; view: "list" | "map"; label: string; Icon: typeof List }) {
  const active = (q.view ?? "list") === view;
  return (
    <Link
      href={`/search?${toSearchParams({ ...q, view })}`}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${active ? "bg-navy text-white" : "text-ink/70 hover:text-ink"}`}
    >
      <Icon className="size-4" aria-hidden /> {label}
    </Link>
  );
}

function Filters({ q }: { q: SearchQuery }) {
  return (
    <aside>
      <form action="/search" className="card space-y-5 p-5 lg:sticky lg:top-24">
        <p className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
        </p>
        {q.view && <input type="hidden" name="view" value={q.view} />}
        <div>
          <label className="label" htmlFor="f-q">Keyword</label>
          <input id="f-q" name="q" defaultValue={q.q} className="field" placeholder="Chakan, crane, MIDC…" />
        </div>
        <Select id="cluster" label="Cluster" value={q.cluster} options={CLUSTERS.map((c) => [c.slug, c.name])} any="All clusters" />
        <Select id="asset" label="Property type" value={q.asset} options={Object.entries(ASSET_TYPES).map(([k, v]) => [k, v.label])} any="All types" />
        <Select id="deal" label="Deal" value={q.deal} options={Object.entries(DEAL_TYPES)} any="Buy or lease" />
        <div>
          <span className="label">Size (sq ft)</span>
          <div className="grid grid-cols-2 gap-2">
            <input name="minSqft" aria-label="Minimum sq ft" defaultValue={q.minSqft} inputMode="numeric" className="field" placeholder="Min" />
            <input name="maxSqft" aria-label="Maximum sq ft" defaultValue={q.maxSqft} inputMode="numeric" className="field" placeholder="Max" />
          </div>
          <p className="mt-1 text-xs text-muted">1 acre = 43,560 sq ft</p>
        </div>
        <Select
          id="maxBudget"
          label="Budget (total, or monthly rent)"
          value={q.maxBudget ? String(q.maxBudget) : undefined}
          options={[
            ["1000000", "Up to ₹10 L/mo"], ["3000000", "Up to ₹30 L/mo"], ["50000000", "Up to ₹5 Cr"],
            ["150000000", "Up to ₹15 Cr"], ["500000000", "Up to ₹50 Cr"],
          ]}
          any="Any budget"
        />
        <Select id="minKva" label="Sanctioned power" value={q.minKva ? String(q.minKva) : undefined} options={[["100", "100+ kVA"], ["300", "300+ kVA"], ["500", "500+ kVA"], ["1000", "1 MVA+"]]} any="Any" />
        <Select id="pollution" label="Allows pollution category" value={q.pollution} options={[["white", "White"], ["green", "Green"], ["orange", "Orange"], ["red", "Red"]]} any="Any" />
        <Select id="minLevel" label="Verification" value={q.minLevel ? String(q.minLevel) : undefined} options={[["1", "KYC or better"], ["2", "Documents or better"], ["3", "Site verified"]]} any="All listings" />
        <Select id="postedBy" label="Posted by" value={q.postedBy} options={Object.entries(POSTED_BY)} any="Anyone" />
        <div className="flex gap-2">
          <button className="btn-dark flex-1">Apply</button>
          <Link href="/search" className="btn-ghost">Reset</Link>
        </div>
      </form>
    </aside>
  );
}

function Select({ id, label, value, options, any }: { id: string; label: string; value?: string; options: [string, string][]; any: string }) {
  return (
    <div>
      <label className="label" htmlFor={`f-${id}`}>{label}</label>
      <select id={`f-${id}`} name={id} defaultValue={value ?? ""} className="field">
        <option value="">{any}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}
