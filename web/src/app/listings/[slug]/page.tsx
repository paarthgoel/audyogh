import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight, Circle, Clock, MapPin } from "lucide-react";
import { ASSET_TYPES, CLU_STATUS, DEAL_TYPES, POSTED_BY, TITLE_TYPES, VERIFICATION_LEVELS, clusterBySlug } from "@/lib/constants";
import { altArea, formatArea, inr, normalisedRates, priceLabel, timeAgo } from "@/lib/format";
import { isStale } from "@/lib/search";
import { currentUser, visitorId } from "@/lib/auth";
import { getListingBySlug, getParkById, getProof, getPublishedListings, getUserById, hasInterest, proofLines, toPublicUser } from "@/lib/store";
import type { DistanceKey, Listing } from "@/lib/types";
import { PhotoGallery } from "@/components/property-photos";
import { PollutionChips, ProofLine, VerificationBadge } from "@/components/badges";
import { EnquiryForm } from "@/components/enquiry-form";
import { InterestButton } from "@/components/interest-button";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { ShareButtons } from "@/components/share";
import { ViewBeacon } from "@/components/view-beacon";
import { CompareToggle } from "@/components/compare";

export async function generateMetadata({ params }: PageProps<"/listings/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  if (!l || l.status !== "published") return { title: "Property not found" };
  const title = `${l.title} — ${priceLabel(l)}`;
  const description = `${ASSET_TYPES[l.assetType].label} ${DEAL_TYPES[l.dealType].toLowerCase()} in ${l.city}, ${l.state}. ${formatArea(l.area.value, l.area.unit)}${l.specs.powerKva ? `, ${l.specs.powerKva} kVA` : ""}. ${VERIFICATION_LEVELS[l.verification.level].label}.`;
  return {
    title,
    description,
    alternates: { canonical: `/listings/${l.slug}` },
    openGraph: { title, description, type: "website", url: `/listings/${l.slug}`, ...(l.photos?.length ? { images: [{ url: l.photos[0] }] } : {}) },
  };
}

export default function ListingPage({ params, searchParams }: PageProps<"/listings/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-[70vh] max-w-7xl animate-pulse px-6 py-8"><div className="h-full rounded-2xl bg-ink/5" /></div>}>
      <ListingContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ListingContent({ params, searchParams }: Pick<PageProps<"/listings/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" && /^[a-z0-9-]{2,40}$/.test(sp.ref) ? sp.ref : undefined;

  const l = await getListingBySlug(slug);
  const user = await currentUser();
  // Drafts are visible only to their owner and admins (v1 served drafts publicly).
  if (!l || (l.status !== "published" && l.status !== "closed" && user?.id !== l.ownerId && user?.role !== "admin")) notFound();

  const [ownerFull, park, proofMap, vid] = await Promise.all([getUserById(l.ownerId), l.parkId ? getParkById(l.parkId) : undefined, getProof([l.id]), visitorId()]);
  const owner = ownerFull ? toPublicUser(ownerFull) : undefined;
  const proof = proofMap[l.id];
  const interested = vid ? await hasInterest(l.id, vid) : false;
  const cluster = clusterBySlug(l.clusterSlug);
  const rates = normalisedRates(l);
  const clu = l.specs.cluStatus ? CLU_STATUS[l.specs.cluStatus] : undefined;
  const isOwner = user?.id === l.ownerId;
  // Credit the broker whose link brought the visitor; otherwise the lister's own handle when they're a broker.
  const creditHandle = ref ?? undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: l.title,
    description: l.summary,
    datePosted: l.createdAt,
    url: `/listings/${l.slug}`,
    ...(rates
      ? {
          offers: {
            "@type": "Offer",
            price: Math.round(rates.kind === "lease" ? (rates.monthly ?? rates.perSqftMonth) : rates.total),
            priceCurrency: "INR",
            businessFunction: l.dealType === "lease" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          },
        }
      : {}),
    ...(l.photos?.length ? { image: l.photos } : {}),
    address: { "@type": "PostalAddress", addressLocality: l.city, addressRegion: l.state, addressCountry: "IN" },
    geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lng },
  };
  const faqLd = l.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: l.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : undefined;

  return (
    <article className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />}
      <ViewBeacon listingId={l.id} refHandle={creditHandle} />

      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/search" className="hover:text-ink">Search</Link>
        <ChevronRight className="size-3.5" aria-hidden />
        {cluster ? (
          <>
            <Link href={`/clusters/${cluster.slug}`} className="hover:text-ink">{cluster.name}</Link>
            <ChevronRight className="size-3.5" aria-hidden />
          </>
        ) : (
          <>
            <Link href={`/search?state=${encodeURIComponent(l.state)}`} className="hover:text-ink">{l.state}</Link>
            <ChevronRight className="size-3.5" aria-hidden />
          </>
        )}
        <span className="truncate text-ink">{l.title}</span>
      </nav>

      {l.status !== "published" && (
        <div className="mb-4 rounded-xl bg-warn-50 px-4 py-3 text-sm text-warn">
          {l.status === "closed" ? "This property has been marked sold / let out by the lister." : `Preview — status: ${l.status}. Only you and Audyogh admins can see this page.`}
          {l.rejectionReason && <> Reason: {l.rejectionReason}</>}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          <header className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <span className="chip bg-navy text-white">{DEAL_TYPES[l.dealType]}</span>
              <span className="chip bg-paper ring-1 ring-line">{ASSET_TYPES[l.assetType].label}</span>
              <VerificationBadge level={l.verification.level} />
              {isStale(l) && (
                <span className="chip bg-warn-50 text-warn"><Clock className="size-3.5" aria-hidden /> Not refreshed in 90+ days</span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{l.title}</h1>
            <p className="flex items-center gap-1.5 text-muted">
              <MapPin className="size-4 shrink-0" aria-hidden /> {placeLine(l)}
            </p>
            <p className="text-sm text-muted">
              {l.source ? <>Carried over from Indlay · last updated {timeAgo(l.refreshedAt)}</> : <>Listed {timeAgo(l.createdAt)} · Availability confirmed {timeAgo(l.refreshedAt)}</>}
            </p>
          </header>

          <PhotoGallery photos={l.photos} type={l.assetType} title={l.title} />

          <section className="card p-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="label">{l.dealType === "lease" ? "Rent" : "Asking price"}</p>
                <p className="text-3xl font-bold tracking-tight">
                  {priceLabel(l)}
                  {l.price.negotiable && <span className="ml-2 align-middle text-sm font-medium text-muted">negotiable</span>}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
                {!rates ? (
                  <p className="col-span-full max-w-xs text-sm text-muted">The developer shares current rates on enquiry. Ask below and we&apos;ll get you the latest price sheet.</p>
                ) : rates.kind === "lease" ? (
                  rates.monthly !== undefined ? (
                    <>
                      <Stat k="Monthly rent" v={inr(rates.monthly)} />
                      <Stat k="Annual rent" v={inr(rates.monthly * 12)} />
                      {l.lease?.depositMonths ? <Stat k="Deposit" v={`${l.lease.depositMonths} months · ${inr(rates.monthly * l.lease.depositMonths)}`} /> : null}
                    </>
                  ) : (
                    <Stat k="Rent" v={`${inr(rates.perSqftMonth, { compact: false })}/sq ft/mo`} />
                  )
                ) : (
                  <>
                    <Stat k="Total" v={inr(rates.total)} />
                    {rates.perSqft !== undefined && <Stat k="Per sq ft" v={inr(rates.perSqft, { compact: false })} />}
                    {rates.perAcre !== undefined && <Stat k="Per acre" v={inr(rates.perAcre)} />}
                  </>
                )}
              </dl>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <Suspense fallback={null}>
                <InterestButton
                  listingId={l.id}
                  initialInterested={interested}
                  initialCount={proof.interested}
                  refHandle={creditHandle}
                  disabledReason={isOwner ? "You can't mark interest on your own listing" : l.status !== "published" ? "Not available" : undefined}
                />
              </Suspense>
              <CompareToggle id={l.id} slug={l.slug} title={l.title} />
            </div>
            <ProofLine lines={proofLines(proof).slice(1)} className="mt-3" />
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">About this property</h2>
            <p className="leading-relaxed text-ink/85">{l.summary}</p>
            {(l.developer || l.category || l.plotSizes?.length) && (
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                {l.developer && <div><dt className="text-muted">Developer</dt><dd className="font-medium">{l.developer}</dd></div>}
                {l.category && <div><dt className="text-muted">Category</dt><dd className="font-medium">{l.category}</dd></div>}
                {l.rera && <div><dt className="text-muted">RERA</dt><dd className="font-medium">{l.rera}</dd></div>}
                {l.plotSizes?.length ? <div><dt className="text-muted">Plot sizes</dt><dd className="font-medium">{l.plotSizes.join(" · ")}</dd></div> : null}
              </dl>
            )}
            {l.description && <LongText text={l.description} />}
            {l.highlights.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {l.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {h}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <SpecCard title="Size & building">
              <Row k={l.parkId ? "Project size" : "Plot / area"} v={`${formatArea(l.area.value, l.area.unit)}${altArea(l) ? ` (${altArea(l)})` : ""}`} />
              {l.area.unit === "bigha" && <Row k="Note" v="Bigha size varies by state; confirm with the lister." />}
              <Row k="Built-up" v={l.builtUpSqft ? `${l.builtUpSqft.toLocaleString("en-IN")} sq ft` : "—"} />
              <Row k="Clear height" v={l.specs.clearHeightFt ? `${l.specs.clearHeightFt} ft` : "—"} />
              <Row k="Docks" v={l.specs.docks ?? "—"} />
              <Row k="Floor load" v={l.specs.floorLoadTPerSqm ? `${l.specs.floorLoadTPerSqm} T/sq m` : "—"} />
              <Row k="Possession" v={{ ready: "Ready", under_construction: "Under construction", "3_months": "Within 3 months" }[l.specs.possession ?? "ready"]} />
            </SpecCard>
            <SpecCard title="Utilities & access">
              <Row k="Sanctioned power" v={l.specs.powerKva ? `${l.specs.powerKva.toLocaleString("en-IN")} kVA` : "Not sanctioned yet"} />
              <Row k="Water" v={l.specs.water ?? "—"} />
              <Row k="Approach road" v={l.specs.roadWidthFt ? `${l.specs.roadWidthFt} ft` : "—"} />
              <Row k="Fire NOC" v={l.specs.fireNoc === undefined ? "—" : l.specs.fireNoc ? "Valid" : "Not yet"} />
            </SpecCard>
            <SpecCard title="Land & compliance">
              <Row k="Title" v={l.specs.titleType ? TITLE_TYPES[l.specs.titleType] : "—"} />
              <Row
                k="Land use"
                v={
                  clu ? (
                    <span className={`inline-flex items-center gap-1 ${clu.ok ? "text-ok" : "text-warn"}`}>
                      {clu.ok ? <CheckCircle2 className="size-4" aria-hidden /> : <AlertTriangle className="size-4" aria-hidden />} {clu.label}
                    </span>
                  ) : "—"
                }
              />
              <Row k="Pollution categories" v={<PollutionChips allowed={l.specs.pollutionAllowed} />} />
              {l.specs.titleType === "agricultural" && (
                <p className="mt-2 rounded-lg bg-warn-50 p-3 text-xs text-warn">
                  Agricultural title: industrial use needs conversion. NRIs/OCIs cannot buy agricultural land under RBI rules.
                </p>
              )}
            </SpecCard>
            <SpecCard title="Connectivity">
              {(
                [["highway", "National highway"], ["airport", "Airport"], ["rail", "Railway station"], ["port", "Seaport"], ["icd", "ICD / container depot"], ["city", "City centre"]] as const
              ).map(([k, label]) => <DistanceRow key={k} l={l} k={k} label={label} />)}
            </SpecCard>
            {l.lease && (
              <SpecCard title="Lease terms">
                <Row k="Tenure" v={l.lease.tenureYears ? `${l.lease.tenureYears} years` : "—"} />
                <Row k="Lock-in" v={l.lease.lockInYears ? `${l.lease.lockInYears} years` : "—"} />
                <Row k="Escalation" v={l.lease.escalationPct ? `${l.lease.escalationPct}% a year` : "—"} />
                <Row k="Security deposit" v={l.lease.depositMonths ? `${l.lease.depositMonths} months` : "—"} />
                <p className="mt-2 text-xs text-muted">GST at 18% typically applies to industrial rent; input tax credit is usually available.</p>
              </SpecCard>
            )}
          </section>

          <section className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">What Audyogh has verified</h2>
              <Link href="/verification" className="text-sm font-semibold text-navy hover:underline">How verification works</Link>
            </div>
            <ul className="mt-4 space-y-3">
              {l.verification.checks.map((c) => (
                <li key={c.key} className="flex items-start gap-3 text-sm">
                  {c.passed ? <CheckCircle2 className="size-5 shrink-0 text-ok" aria-hidden /> : <Circle className="size-5 shrink-0 text-ink/25" aria-hidden />}
                  <span className={c.passed ? "" : "text-muted"}>
                    {c.label}
                    {c.passed && c.at && <span className="text-muted"> · {new Date(c.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>}
                    {!c.passed && <span className="sr-only"> (not yet checked)</span>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">Verification reduces risk but is not legal advice. Do your own title search before paying any advance.</p>
          </section>

          {park && (
            <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <p className="label">Inside industrial park</p>
                <p className="text-lg font-semibold">{park.name}</p>
                <p className="text-sm text-muted">{park.amenities.slice(0, 3).join(" · ")}</p>
              </div>
              <Link href={`/parks/${park.slug}`} className="btn-ghost">View park</Link>
            </section>
          )}

          <section>
            <h2 className="mb-3 text-xl font-semibold">Location</h2>
            <ListingMap className="h-80" pins={[{ id: l.id, slug: l.slug, title: l.title, price: priceLabel(l), lat: l.lat, lng: l.lng }]} />
            <p className="mt-2 text-xs text-muted">
              {l.approxLocation ? `Location not yet pinned: the marker shows ${l.district || l.state}, not the site. Ask for the exact location.` : "Pin shows the approximate area. The exact location is shared on enquiry."}
            </p>
          </section>

          {l.faqs?.length ? (
            <section>
              <h2 className="mb-3 text-xl font-semibold">Questions buyers ask</h2>
              <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-paper">
                {l.faqs.map((f) => (
                  <details key={f.q} className="group px-5 py-4">
                    <summary className="cursor-pointer list-none font-medium marker:hidden">
                      <span className="flex items-start justify-between gap-4">
                        {f.q}
                        <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-open:rotate-90" aria-hidden />
                      </span>
                    </summary>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/80">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="mb-4 text-lg font-semibold">Talk to the lister</h2>
            {l.status === "published" ? (
              <EnquiryForm listingId={l.id} refHandle={creditHandle} sourcePath={`/listings/${l.slug}`} listerName={owner?.company ?? owner?.name ?? "the lister"} />
            ) : (
              <p className="text-sm text-muted">Enquiries are closed for this listing.</p>
            )}
          </div>
          {owner && (
            <div className="card p-5">
              <p className="label">Listed by · {POSTED_BY[l.postedBy]}</p>
              <p className="font-semibold">{owner.company ?? owner.name}</p>
              <p className="text-sm text-muted">{owner.name}{owner.rera ? ` · RERA ${owner.rera}` : ""}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {owner.kycVerified ? <VerificationBadge level={1} /> : <VerificationBadge level={0} />}
              </div>
              {owner.handle && (
                <Link href={`/b/${owner.handle}`} className="mt-3 inline-flex text-sm font-semibold text-navy hover:underline">
                  See all listings by {owner.company ?? owner.name} →
                </Link>
              )}
            </div>
          )}
          <div className="card p-5">
            <p className="mb-3 text-sm font-semibold">Share with your team</p>
            <ShareButtons path={`/listings/${l.slug}${creditHandle ? `?ref=${creditHandle}` : ""}`} text={`${l.title} — ${priceLabel(l)} on Audyogh`} />
          </div>
        </aside>
      </div>

      <Suspense fallback={null}>
        <Similar listing={l} />
      </Suspense>
    </article>
  );
}

async function Similar({ listing }: { listing: Listing }) {
  const all = await getPublishedListings();
  const similar = all
    .filter((x) => x.id !== listing.id && (x.state === listing.state || (listing.clusterSlug !== "" && x.clusterSlug === listing.clusterSlug)))
    .map((x) => ({ x, score: Number(x.district === listing.district) * 4 + Number(x.assetType === listing.assetType) * 2 + Number(!!x.photos?.length) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ x }) => x);
  if (!similar.length) return null;
  const proof = await getProof(similar.map((s) => s.id));
  return (
    <section className="mt-14">
      <h2 className="mb-5 text-2xl font-bold tracking-tight">Similar properties</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {similar.map((s) => (
          <ListingCard key={s.id} listing={s} proof={proofLines(proof[s.id])} />
        ))}
      </div>
    </section>
  );
}

/** "Khekada, Baghpat, 250101, Uttar Pradesh" without repeating parts. */
function placeLine(l: Listing) {
  const parts = [l.address, l.city, l.district, l.state].flatMap((p) => p.split(",").map((x) => x.trim())).filter(Boolean);
  const seen = new Set<string>();
  return parts.filter((p) => !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase())).join(", ");
}

function DistanceRow({ l, k, label }: { l: Listing; k: DistanceKey; label: string }) {
  const km = l.distancesKm[k];
  const name = l.distanceLabels?.[k];
  if (km === undefined && !name) return null;
  return <Row k={label} v={[name, km !== undefined ? `${km} km` : null].filter(Boolean).join(" · ")} />;
}

/** Plain-text description: blank lines are paragraphs, "• " lines are bullets. Long text folds. */
function LongText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  const body = (bs: string[]) =>
    bs.map((b, i) => {
      const lines = b.split("\n").filter(Boolean);
      if (lines.length && lines.every((x) => x.startsWith("• "))) {
        return (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {lines.map((x, j) => <li key={j}>{x.slice(2)}</li>)}
          </ul>
        );
      }
      return lines.map((x, j) =>
        x.startsWith("• ") ? (
          <p key={`${i}-${j}`} className="pl-4 -indent-3">{x}</p>
        ) : (
          <p key={`${i}-${j}`} className={lines.length === 1 && x.length < 60 && x.endsWith(":") ? "font-semibold text-ink" : ""}>{x}</p>
        ),
      );
    });
  if (blocks.length <= 3 && text.length < 900) return <div className="mt-4 space-y-3 leading-relaxed text-ink/85">{body(blocks)}</div>;
  return (
    <details className="group mt-4">
      <summary className="cursor-pointer list-none">
        <div className="space-y-3 leading-relaxed text-ink/85 group-open:hidden">{body(blocks.slice(0, 2))}</div>
        <span className="mt-3 inline-block text-sm font-semibold text-navy hover:underline group-open:hidden">Read the full description</span>
      </summary>
      <div className="space-y-3 leading-relaxed text-ink/85">{body(blocks)}</div>
    </details>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}

function SpecCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      <dl className="divide-y divide-line text-sm">{children}</dl>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
