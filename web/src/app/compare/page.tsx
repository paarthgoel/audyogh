import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ASSET_TYPES, CLU_STATUS, DEAL_TYPES, TITLE_TYPES, VERIFICATION_LEVELS } from "@/lib/constants";
import { altArea, formatArea, inr, normalisedRates, priceLabel } from "@/lib/format";
import { getListingById, getProof } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { PollutionChips } from "@/components/badges";

export const metadata: Metadata = { title: "Compare properties", robots: { index: false } };

export default function ComparePage({ searchParams }: PageProps<"/compare">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Compare properties</h1>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-ink/5" />}>
        <Table searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Table({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const sp = await searchParams;
  const ids = (typeof sp.ids === "string" ? sp.ids : "").split(",").filter(Boolean).slice(0, 4);
  const listings = (await Promise.all(ids.map(getListingById))).filter((l): l is Listing => !!l && l.status === "published");
  if (listings.length < 2) {
    return (
      <p className="card mt-6 p-8 text-muted">
        Add at least two properties with the <strong>Compare</strong> button, then open this page from the tray at the bottom. <Link href="/search" className="font-semibold text-navy">Browse properties</Link>
      </p>
    );
  }
  const proof = await getProof(listings.map((l) => l.id));
  const rows: [string, (l: Listing) => React.ReactNode][] = [
    ["Type", (l) => `${ASSET_TYPES[l.assetType].label} · ${DEAL_TYPES[l.dealType]}`],
    ["Location", (l) => `${l.city}, ${l.state}`],
    ["Price", (l) => priceLabel(l)],
    ["Normalised", (l) => { const r = normalisedRates(l); return r.perSqftMonth ? `${inr(r.monthly!)} /month` : `${inr(r.perSqft!, { compact: false })}/sq ft · ${inr(r.perAcre!)}/acre`; }],
    ["Area", (l) => `${formatArea(l.area.value, l.area.unit)}${altArea(l) ? ` (${altArea(l)})` : ""}`],
    ["Power", (l) => (l.specs.powerKva ? `${l.specs.powerKva} kVA` : "—")],
    ["Road width", (l) => (l.specs.roadWidthFt ? `${l.specs.roadWidthFt} ft` : "—")],
    ["Clear height", (l) => (l.specs.clearHeightFt ? `${l.specs.clearHeightFt} ft` : "—")],
    ["Title", (l) => (l.specs.titleType ? TITLE_TYPES[l.specs.titleType] : "—")],
    ["Land use", (l) => (l.specs.cluStatus ? CLU_STATUS[l.specs.cluStatus].label : "—")],
    ["Pollution", (l) => <PollutionChips allowed={l.specs.pollutionAllowed} />],
    ["Highway", (l) => (l.distancesKm.highway !== undefined ? `${l.distancesKm.highway} km` : "—")],
    ["Airport", (l) => (l.distancesKm.airport !== undefined ? `${l.distancesKm.airport} km` : "—")],
    ["Verification", (l) => VERIFICATION_LEVELS[l.verification.level].label],
    ["Interested", (l) => proof[l.id].interested],
  ];
  return (
    <div className="card mt-6 overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="w-40 p-4" />
            {listings.map((l) => (
              <th key={l.id} className="p-4 align-top">
                <Link href={`/listings/${l.slug}`} className="font-semibold hover:underline">{l.title}</Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(([k, f]) => (
            <tr key={k}>
              <th scope="row" className="p-4 font-medium text-muted">{k}</th>
              {listings.map((l) => <td key={l.id} className="p-4">{f(l)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
