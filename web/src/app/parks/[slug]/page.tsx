import type { Metadata } from "next";
import { photoUrl } from "@/lib/photos";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Landmark } from "lucide-react";
import { clusterBySlug } from "@/lib/constants";
import { getParkBySlug, getProof, getPublishedListings, proofLines } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { PollutionChips } from "@/components/badges";
import { PhotoGallery } from "@/components/property-photos";
import { parkPin } from "@/lib/pins";

const OWNERSHIP = { government: "Government", private: "Private", ppp: "Public–private", jv: "Joint venture" } as const;

export async function generateMetadata({ params }: PageProps<"/parks/[slug]">): Promise<Metadata> {
  const p = await getParkBySlug((await params).slug);
  return p
    ? { title: `${p.name}, ${p.city}`, description: p.description, alternates: { canonical: `/parks/${p.slug}` }, ...(p.photos?.length ? { openGraph: { images: [{ url: photoUrl(p.photos[0]) }] } } : {}) }
    : { title: "Park not found" };
}

export default function ParkPage({ params }: PageProps<"/parks/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-[1320px] animate-pulse px-6 py-10"><div className="h-full rounded-2xl bg-ink/5" /></div>}>
      <Park params={params} />
    </Suspense>
  );
}

async function Park({ params }: { params: PageProps<"/parks/[slug]">["params"] }) {
  const p = await getParkBySlug((await params).slug);
  if (!p) notFound();
  const units = (await getPublishedListings()).filter((l) => l.parkId === p.id);
  const proof = await getProof(units.map((u) => u.id));
  return (
    <div className="container-x py-10">
      <p className="eyebrow">{[clusterBySlug(p.clusterSlug)?.name ?? p.city, p.state].filter(Boolean).join(" · ")}</p>
      <h1 className="mt-2 text-3xl font-semibold md:text-5xl">{p.name}</h1>
      <p className="mt-2 text-muted">
        {[`Developed by ${p.developer}`, OWNERSHIP[p.ownership], p.totalAcres ? `${p.totalAcres.toLocaleString("en-IN")} acres` : null].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-4 max-w-3xl text-lg text-ink/85">{p.description}</p>
      <div className="mt-8">
        <PhotoGallery photos={p.photos} type="park_plot" title={p.name} />
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Amenities</h2>
          <ul className="space-y-2 text-sm">
            {p.amenities.map((a) => <li key={a} className="flex gap-2"><CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden /> {a}</li>)}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Sectors & pollution categories</h2>
          <p className="mb-3 text-sm">{p.parkTypes.join(", ")}</p>
          <PollutionChips allowed={p.pollutionAllowed} />
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Incentives</h2>
          {p.incentives.length ? (
            <ul className="space-y-2 text-sm">
              {p.incentives.map((i) => <li key={i} className="flex gap-2"><Landmark className="size-4 shrink-0 text-accent" aria-hidden /> {i}</li>)}
            </ul>
          ) : (
            <p className="text-sm text-muted">Not listed yet. {p.state} has state industrial-policy subsidies; ask us which apply to your project.</p>
          )}
          <p className="mt-3 text-xs text-muted">Eligibility depends on sector, investment and state policy. Confirm with the state nodal agency.</p>
        </div>
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-bold tracking-tight">{units.length === 1 && units[0].source ? "Plots and pricing" : "Available inside this park"}</h2>
      {units.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => <ListingCard key={u.id} listing={u} proof={proofLines(proof[u.id])} />)}
        </div>
      ) : (
        <p className="card p-6 text-muted">No units listed right now. Post a requirement and we&apos;ll check with the developer.</p>
      )}
      <div className="mt-10">
        <ListingMap className="h-96" pins={[parkPin(p)]} />
        {p.approxLocation && <p className="mt-2 text-xs text-muted">Location not yet pinned: the marker shows {p.city || p.state}, not the park.</p>}
      </div>
    </div>
  );
}
