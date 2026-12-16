import Link from "next/link";
import { MapPin, Zap } from "lucide-react";
import { ASSET_TYPES, DEAL_TYPES, POSTED_BY } from "@/lib/constants";
import { altArea, formatArea, priceLabel } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { PropertyCover } from "./property-photos";
import { ProofLine, VerificationBadge } from "./badges";
import { CompareToggle } from "./compare";

export function ListingCard({ listing: l, proof = [], refHandle }: { listing: Listing; proof?: string[]; refHandle?: string }) {
  const href = `/listings/${l.slug}${refHandle ? `?ref=${refHandle}` : ""}`;
  const alt = altArea(l);
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative">
        <PropertyCover photos={l.photos} type={l.assetType} title={l.title} className="aspect-[16/9]" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="chip bg-paper/95 text-ink">{DEAL_TYPES[l.dealType]}</span>
          <span className="chip bg-paper/95 text-ink">{ASSET_TYPES[l.assetType].label}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg font-bold tracking-tight text-ink">
            {priceLabel(l)}
            {l.price.negotiable && <span className="ml-1.5 text-xs font-medium text-muted">negotiable</span>}
          </p>
          <VerificationBadge level={l.verification.level} compact />
        </div>
        <h3 className="line-clamp-2 font-semibold leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0">
            {l.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{[...new Set([l.city, l.district, l.state].filter(Boolean))].join(", ")}</span>
        </p>
        <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <div>
            <dt className="sr-only">Area</dt>
            <dd className="font-medium">
              {formatArea(l.area.value, l.area.unit)}
              {alt && <span className="text-muted"> · {alt}</span>}
            </dd>
          </div>
          {l.specs.powerKva ? (
            <div className="flex items-center gap-1">
              <dt className="sr-only">Power</dt>
              <Zap className="size-3.5 text-accent" aria-hidden />
              <dd>{l.specs.powerKva.toLocaleString("en-IN")} kVA</dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="space-y-1">
            <ProofLine lines={proof.slice(0, 1)} />
            <p className="text-xs text-muted">By {POSTED_BY[l.postedBy].toLowerCase()}</p>
          </div>
          <div className="relative z-10">
            <CompareToggle id={l.id} slug={l.slug} title={l.title} />
          </div>
        </div>
      </div>
    </article>
  );
}
