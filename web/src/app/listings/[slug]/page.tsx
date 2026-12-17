import type { Metadata } from "next";
import { photoUrl } from "@/lib/photos";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle, Building2, CheckCircle2, ChevronRight, Circle, Clock, Container, Factory, Hammer, HardHat, LandPlot, MapPin, Plane, Route, Ruler, ScrollText, Ship, TrainFront } from "lucide-react";
import { ASSET_TYPES, CLU_STATUS, DEAL_TYPES, POSTED_BY, TITLE_TYPES, VERIFICATION_LEVELS, clusterBySlug } from "@/lib/constants";
import { altArea, daysSince, formatArea, hasPrice, inr, normalisedRates, priceLabel, ratesLabel, timeAgo } from "@/lib/format";
import { isStale, parseQuery, toSearchParams } from "@/lib/search";
import { buildPlaces, fitFor, hasFitCriteria } from "@/lib/brief";
import { FitBreakdown } from "@/components/fit";
import { currentUser, visitorId } from "@/lib/auth";
import { getListingBySlug, getParkById, getProof, getPublishedListings, getUserById, hasInterest, proofLines, toPublicUser } from "@/lib/store";
import type { DistanceKey, Listing } from "@/lib/types";
import { PhotoGallery } from "@/components/property-photos";
import { SaveButton } from "@/components/saved";
import { listingPin } from "@/lib/pins";
import { PollutionChips, ProofLine, VerificationBadge } from "@/components/badges";
import { EnquiryForm } from "@/components/enquiry-form";
import { InterestButton } from "@/components/interest-button";
import { ListingCard } from "@/components/listing-card";
import { ListingMap } from "@/components/listing-map";
import { ShareButtons } from "@/components/share";
import { ViewBeacon } from "@/components/view-beacon";
import { CompareToggle } from "@/components/compare";
import { MobileContactBar } from "@/components/mobile-contact-bar";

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
    openGraph: { title, description, type: "website", url: `/listings/${l.slug}`, ...(l.photos?.length ? { images: [{ url: photoUrl(l.photos[0]) }] } : {}) },
  };
}

export default function ListingPage({ params, searchParams }: PageProps<"/listings/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-[70vh] max-w-[1320px] animate-pulse px-6 py-8"><div className="h-full rounded-2xl bg-ink/5" /></div>}>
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
  // Arrived from brief matches: score this listing against the same brief.
  const brief = parseQuery(sp);
  const fit = brief.fit === "on" && hasFitCriteria(brief) ? fitFor(l, brief, buildPlaces(await getPublishedListings())) : undefined;
  const backToMatches = `/search?${toSearchParams({ ...brief, page: undefined })}`;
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
    <article className="container-x pt-6 pb-24 lg:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />}
      <ViewBeacon listingId={l.id} refHandle={creditHandle} />
      <MobileContactBar
        price={priceLabel(l)}
        summary={[l.area.value ? formatArea(l.area.value, l.area.unit) : null, ASSET_TYPES[l.assetType].label, DEAL_TYPES[l.dealType]].filter(Boolean).join(" · ")}
      />

      <div className="relative">
        <PhotoGallery photos={l.photos} type={l.assetType} title={l.title} />
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <SaveButton item={{ id: l.id, slug: l.slug, title: l.title }} variant="inline" />
        </div>
      </div>

      {l.status !== "published" && (
        <div className="mt-4 rounded-xl bg-warn-50 px-4 py-3 text-sm text-warn">
          {l.status === "closed" ? "This property has been marked sold / let out by the lister." : `Preview — status: ${l.status}. Only you and Audyogh admins can see this page.`}
          {l.rejectionReason && <> Reason: {l.rejectionReason}</>}
        </div>
      )}


      <nav aria-label="On this page" className="no-scrollbar sticky top-16 z-20 -mx-4 mt-6 flex items-center gap-1 overflow-x-auto border-b border-line bg-paper/95 px-4 backdrop-blur-xl sm:mx-0 sm:px-0">
        {[
          ["price", "Price & interest"],
          ["overview", "Overview"],
          ["specs", "Specifications"],
          ["verification", "Verification"],
          ["location", "Getting around"],
          ...(l.faqs?.length ? [["faqs", "FAQs"]] : []),
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 border-b-2 border-transparent px-3 py-3.5 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-ink">
            {label}
          </a>
        ))}
        <span className="ml-auto hidden shrink-0 pl-4 text-sm font-bold md:inline">{priceLabel(l)}</span>
        <a href="#contact" className="btn-primary my-2 ml-3 shrink-0 py-2 max-lg:hidden">Contact</a>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-14">
          {/* Summary: status, the price as the loudest number, the place, then the three numbers an industrial buyer screens on. */}
          <header className="min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-sand font-semibold text-ink">
                  <span className="size-2 rounded-full bg-accent" aria-hidden /> {DEAL_TYPES[l.dealType]}
                </span>
                <span className="chip bg-sand text-ink">{ASSET_TYPES[l.assetType].label}</span>
                <VerificationBadge level={l.verification.level} />
                {isStale(l) && (
                  <span className="chip bg-warn-50 text-warn"><Clock className="size-3.5" aria-hidden /> Not refreshed in 90+ days</span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                <div className="min-w-0">
                  {hasPrice(l) ? (
                    <>
                      <p className="text-4xl font-bold tracking-tight sm:text-5xl">{priceLabel(l)}</p>
                      <h1 className="mt-3 text-xl leading-snug font-semibold sm:text-2xl">{l.title}</h1>
                    </>
                  ) : (
                    <h1 className="text-3xl leading-tight sm:text-[40px]">{l.title}</h1>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 text-ink/80">
                    <MapPin className="size-4 shrink-0 text-muted" aria-hidden /> {placeLine(l)}
                  </p>
                </div>
                <BigNumbers l={l} />
              </div>

              <a href="#contact" className="mt-6 inline-flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl bg-accent-50 px-5 py-3.5 transition-colors hover:bg-accent-50/70">
                <span className="text-ink">
                  {rates ? <><span className="text-muted">Works out to </span><strong>{ratesLabel(l)}</strong></> : <strong>Rates shared on request</strong>}
                </span>
                <span className="font-semibold text-accent-600">{rates ? "Ask for the price sheet" : "Get the latest price sheet"}</span>
              </a>

              {fit && <FitBreakdown fit={fit} backHref={backToMatches} />}

          <FactTiles l={l} clu={clu?.label} />

              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm [&>*+*]:border-l [&>*+*]:border-line-strong [&>*+*]:pl-4">
                {!l.source && <span><strong>{Math.max(0, Math.floor(daysSince(l.createdAt)))} days</strong> on Audyogh</span>}
                {proofLines(proof).map((line) => (
                  <span key={line} className="font-semibold text-accent-600">{line}</span>
                ))}
                <span className="text-muted">{l.source ? `Updated ${timeAgo(l.refreshedAt)}` : `Confirmed ${timeAgo(l.refreshedAt)}`}</span>
              </p>
            </div>
          </header>


          <section id="price">
            <h2 className="mb-4 text-2xl">Price &amp; interest</h2>
            <div className="card p-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="label">{l.dealType === "lease" ? "Rent" : "Asking price"}</p>
                <p className="text-2xl font-bold tracking-tight">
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
            </div>
          </section>

          <section id="overview">
            <h2 className="mb-3 text-2xl">About this property</h2>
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

          <section id="specs">
            <h2 className="mb-4 text-2xl">Specifications</h2>
            <div className="grid gap-4 md:grid-cols-2">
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
            {l.lease && (
              <SpecCard title="Lease terms">
                <Row k="Tenure" v={l.lease.tenureYears ? `${l.lease.tenureYears} years` : "—"} />
                <Row k="Lock-in" v={l.lease.lockInYears ? `${l.lease.lockInYears} years` : "—"} />
                <Row k="Escalation" v={l.lease.escalationPct ? `${l.lease.escalationPct}% a year` : "—"} />
                <Row k="Security deposit" v={l.lease.depositMonths ? `${l.lease.depositMonths} months` : "—"} />
                <p className="mt-2 text-xs text-muted">GST at 18% typically applies to industrial rent; input tax credit is usually available.</p>
              </SpecCard>
            )}
            </div>
          </section>

          <section id="verification" className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">What Audyogh has verified</h2>
              <Link href="/verification" className="link text-sm">How verification works</Link>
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

          <section id="location">
            <h2 className="mb-4 text-2xl">Getting around</h2>
            <Distances l={l} />
            <ListingMap className="h-96" pins={[listingPin(l)]} />
            <p className="mt-2 text-xs text-muted">
              {l.approxLocation ? `Location not yet pinned: the marker shows ${l.district || l.state}, not the site. Ask for the exact location.` : "Pin shows the approximate area. The exact location is shared on enquiry."}
            </p>
          </section>

          {l.faqs?.length ? (
            <section id="faqs">
              <h2 className="mb-4 text-2xl">Questions buyers ask</h2>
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

        <aside id="contact" className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <div className="card p-5 shadow-[var(--shadow-lift)]">
            <p className="text-lg font-bold">Contact {owner?.company ?? owner?.name ?? "the lister"}</p>
            <p className="mb-5 text-sm text-muted">
              {[l.area.value ? formatArea(l.area.value, l.area.unit) : null, ASSET_TYPES[l.assetType].label, DEAL_TYPES[l.dealType]].filter(Boolean).join(" · ")}
            </p>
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
                <Link href={`/b/${owner.handle}`} className="mt-3 inline-flex link text-sm">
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

      <Suspense fallback={null}>
        <NearbyMarkets listing={l} cluster={cluster} />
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
      <h2 className="mb-5 text-2xl">Similar properties nearby</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {similar.map((s) => (
          <ListingCard key={s.id} listing={s} proof={proofLines(proof[s.id])} />
        ))}
      </div>
    </section>
  );
}

const POSSESSION = { ready: "Ready to move", under_construction: "Under construction", "3_months": "Within 3 months" } as const;

/** Three screening numbers, set large: size, power and highway distance (whichever exist). */
function BigNumbers({ l }: { l: Listing }) {
  const nums: [string, string][] = [];
  if (l.area.value > 0) {
    const [n, ...unit] = formatArea(l.area.value, l.area.unit).split(" ");
    nums.push([n, unit.join(" ")]);
  }
  if (l.specs.powerKva) nums.push([l.specs.powerKva.toLocaleString("en-IN"), "kVA power"]);
  if (l.distancesKm.highway !== undefined) nums.push([String(l.distancesKm.highway), `km to ${l.distanceLabels?.highway ?? "highway"}`]);
  else if (l.builtUpSqft) nums.push([l.builtUpSqft.toLocaleString("en-IN"), "sq ft built-up"]);
  if (!nums.length) return null;
  return (
    <dl className="flex gap-8 sm:gap-10">
      {nums.slice(0, 3).map(([v, k]) => (
        <div key={k}>
          <dd className="text-3xl leading-none font-bold tracking-tight sm:text-4xl">{v}</dd>
          <dt className="mt-1.5 max-w-[9rem] text-sm text-ink/80">{k}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Grey icon tiles for the facts that decide fit. */
function FactTiles({ l, clu }: { l: Listing; clu?: string }) {
  const tiles: [typeof Building2, string][] = [
    [Building2, `${ASSET_TYPES[l.assetType].label}${l.category ? ` · ${l.category}` : ""}`],
    [Hammer, POSSESSION[l.specs.possession ?? "ready"]],
  ];
  if (l.specs.titleType) tiles.push([ScrollText, `${TITLE_TYPES[l.specs.titleType]} title`]);
  if (clu) tiles.push([LandPlot, clu]);
  if (l.specs.pollutionAllowed?.length) tiles.push([Factory, `Up to ${l.specs.pollutionAllowed.at(-1)} category`]);
  if (l.developer) tiles.push([HardHat, l.developer]);
  const alt = altArea(l);
  if (alt) tiles.push([Ruler, alt]);
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {tiles.slice(0, 6).map(([Icon, text]) => (
        <li key={text} className="flex items-center gap-3 rounded-xl bg-sand px-4 py-3.5 text-[15px]">
          <Icon className="size-5 shrink-0 text-ink/70" strokeWidth={1.75} aria-hidden />
          <span className="line-clamp-2 first-letter:uppercase">{text}</span>
        </li>
      ))}
    </ul>
  );
}

const DISTANCE_META: [DistanceKey, string, typeof Building2][] = [
  ["highway", "Highway", Route],
  ["airport", "Airport", Plane],
  ["rail", "Railway", TrainFront],
  ["port", "Seaport", Ship],
  ["icd", "Container depot", Container],
  ["city", "City centre", Building2],
];

/** "Getting around": the industrial version of walk and transit scores, from real distances only. */
function Distances({ l }: { l: Listing }) {
  const rows = DISTANCE_META.filter(([k]) => l.distancesKm[k] !== undefined || l.distanceLabels?.[k]);
  if (!rows.length) return null;
  return (
    <ul className="mb-6 grid gap-x-6 gap-y-5 sm:grid-cols-3">
      {rows.map(([k, label, Icon]) => (
        <li key={k} className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-white">
            <Icon className="size-5" aria-hidden />
          </span>
          <span>
            <span className="block text-sm font-semibold">{label}</span>
            {l.distancesKm[k] !== undefined && <span className="block text-lg leading-tight font-bold">{l.distancesKm[k]} km</span>}
            {l.distanceLabels?.[k] && <span className="block text-sm text-muted">{l.distanceLabels[k]}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Breadcrumb trail plus links to nearby markets, at the foot of the page. */
async function NearbyMarkets({ listing: l, cluster }: { listing: Listing; cluster?: { slug: string; name: string } }) {
  const all = await getPublishedListings();
  const cities = new Map<string, number>();
  for (const x of all) if (x.state === l.state && x.city && x.city !== l.city) cities.set(x.city, (cities.get(x.city) ?? 0) + 1);
  const top = [...cities.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  return (
    <footer className="mt-16 border-t border-line pt-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <Link href="/search" className="link font-medium">India</Link>
        <span aria-hidden className="text-muted">•</span>
        <Link href={`/search?state=${encodeURIComponent(l.state)}`} className="link font-medium">{l.state}</Link>
        {cluster && (
          <>
            <span aria-hidden className="text-muted">•</span>
            <Link href={`/clusters/${cluster.slug}`} className="link font-medium">{cluster.name}</Link>
          </>
        )}
        {l.city && (
          <>
            <span aria-hidden className="text-muted">•</span>
            <Link href={`/search?state=${encodeURIComponent(l.state)}&q=${encodeURIComponent(l.city)}`} className="link font-medium">{l.city}</Link>
          </>
        )}
        <span aria-hidden className="text-muted">•</span>
        <span className="font-semibold">{l.title}</span>
      </nav>
      {top.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-lg">Nearby industrial markets</h2>
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {top.map(([city, n]) => (
              <li key={city}>
                <Link href={`/search?state=${encodeURIComponent(l.state)}&q=${encodeURIComponent(city)}`} className="text-accent-600 hover:underline">
                  {city} industrial property <span className="text-muted">({n})</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </footer>
  );
}

/** "Khekada, Baghpat, 250101, Uttar Pradesh" without repeating parts. */
function placeLine(l: Listing) {
  const parts = [l.address, l.city, l.district, l.state].flatMap((p) => p.split(",").map((x) => x.trim())).filter(Boolean);
  const seen = new Set<string>();
  return parts.filter((p) => !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase())).join(", ");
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
        <span className="mt-3 inline-block link text-sm group-open:hidden">Read the full description</span>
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
