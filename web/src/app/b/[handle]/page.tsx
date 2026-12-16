import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, Building, MapPin, MessageCircle } from "lucide-react";
import { ASSET_TYPES, clusterBySlug } from "@/lib/constants";
import { daysSince, priceLabel, waLink } from "@/lib/format";
import { getLeads, getListingsByOwner, getProof, getUserByHandle, proofLines, toPublicUser } from "@/lib/store";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { ShareButtons } from "@/components/share";

export async function generateMetadata({ params }: PageProps<"/b/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const u = await getUserByHandle(handle);
  if (!u) return { title: "Broker not found" };
  const listings = (await getListingsByOwner(u.id)).filter((l) => l.status === "published");
  const name = u.company ?? u.name;
  return {
    title: `${name} — industrial property listings`,
    description: `${listings.length} live industrial listings from ${name} on Audyogh. ${u.bio ?? ""}`.trim(),
    openGraph: { title: `${name} on Audyogh`, description: `${listings.length} live industrial listings`, url: `/b/${handle}` },
  };
}

export default function StorefrontPage({ params }: PageProps<"/b/[handle]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse px-6 py-10"><div className="h-full rounded-2xl bg-ink/5" /></div>}>
      <Storefront params={params} />
    </Suspense>
  );
}

async function Storefront({ params }: { params: PageProps<"/b/[handle]">["params"] }) {
  const { handle } = await params;
  const full = await getUserByHandle(handle);
  if (!full) notFound();
  const u = toPublicUser(full);
  const all = await getListingsByOwner(u.id);
  const live = all.filter((l) => l.status === "published");
  const closed = all.filter((l) => l.status === "closed");
  const proof = await getProof(live.map((l) => l.id));
  const totalInterested = Object.values(proof).reduce((s, p) => s + p.interested, 0);
  const leadsMonth = (await getLeads({ ownerId: u.id })).filter((l) => daysSince(l.createdAt) < 30).length;
  const name = u.company ?? u.name;
  const years = Math.max(1, Math.round(daysSince(u.since) / 365));
  const isDemoPhone = full.phone.startsWith("+910");
  const assetMix = [...new Set(live.map((l) => ASSET_TYPES[l.assetType].plural))];

  return (
    <div>
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="flex gap-5">
            <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-navy text-2xl font-bold text-white" aria-hidden>
              {name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
            </div>
            <div className="space-y-2">
              <p className="eyebrow">{u.listerType === "developer" ? "Developer" : "Broker"} on Audyogh</p>
              <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
              <p className="text-muted">{u.name}{u.rera ? ` · RERA ${u.rera}` : ""} · on Audyogh {years}+ yr</p>
              <div className="flex flex-wrap gap-2">
                {u.kycVerified && <span className="chip bg-ok-50 text-ok"><BadgeCheck className="size-3.5" aria-hidden /> KYC verified</span>}
                {u.clusters?.map((c) => (
                  <Link key={c} href={`/clusters/${c}`} className="chip bg-ink/5 text-ink hover:bg-ink/10">
                    <MapPin className="size-3.5" aria-hidden /> {clusterBySlug(c)?.name ?? c}
                  </Link>
                ))}
              </div>
              {u.bio && <p className="max-w-2xl pt-1 text-ink/80">{u.bio}</p>}
            </div>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            {isDemoPhone ? (
              <span className="btn border border-line text-muted" title="Demo profile — no real number">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp (demo)
              </span>
            ) : (
              <a href={waLink(full.phone, `Hi ${u.name}, I found your listings on Audyogh.`)} target="_blank" rel="noopener" className="btn bg-[#1f9d55] text-white hover:bg-[#178a49]">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp {u.name.split(" ")[0]}
              </a>
            )}
            <ShareButtons path={`/b/${handle}`} text={`${name} — live industrial listings on Audyogh`} />
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 pb-8 sm:grid-cols-4 sm:px-6">
          <Kpi v={live.length} k="Live listings" />
          <Kpi v={totalInterested} k="Businesses interested" />
          <Kpi v={leadsMonth} k="Enquiries (30 days)" />
          <Kpi v={closed.length} k="Marked sold / let out" />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Live inventory</h2>
            <p className="text-sm text-muted">{assetMix.join(" · ") || "No live listings right now"}</p>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Building className="size-4" aria-hidden /> Updated by {u.name.split(" ")[0]} — always current
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((l) => (
            <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} refHandle={handle} />
          ))}
        </div>
        {live.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xl font-semibold">On the map</h2>
            <ListingMap refHandle={handle} className="h-96" pins={live.map((l) => ({ id: l.id, slug: l.slug, title: l.title, price: priceLabel(l), lat: l.lat, lng: l.lng }))} />
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ v, k }: { v: number; k: string }) {
  return (
    <div className="rounded-xl bg-sand p-4">
      <p className="text-2xl font-bold">{v}</p>
      <p className="text-xs text-muted">{k}</p>
    </div>
  );
}
