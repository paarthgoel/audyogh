import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { ASSET_TYPES, DEAL_TYPES, POSTED_BY } from "@/lib/constants";
import { daysSince, formatArea, hasPrice, priceLabel } from "@/lib/format";
import type { Listing } from "@/lib/types";
import type { Fit } from "@/lib/brief";
import { FitBar, FitChips } from "./fit";
import { CompareToggle } from "./compare";
import { PropertyCover } from "./property-photos";
import { SaveButton } from "./saved";

/**
 * Result card. One status badge on the photo, the price as the loudest thing, then a pipe-separated
 * fact line ("10 acre | 800 kVA | Park plot for sale"), the address, and a small line naming the source.
 */
export function ListingCard({ listing: l, proof = [], refHandle, priority = false, fit, query }: { listing: Listing; proof?: string[]; refHandle?: string; priority?: boolean; fit?: Fit; query?: string }) {
  // A brief travels with the link, so the listing page can show the same fit breakdown.
  const params = [refHandle ? `ref=${refHandle}` : "", fit && query ? query : ""].filter(Boolean).join("&");
  const href = `/listings/${l.slug}${params ? `?${params}` : ""}`;
  const place = [...new Set([l.city, l.district, l.state].filter(Boolean))].join(", ");
  const badge = statusBadge(l, proof[0]);
  const priced = hasPrice(l);
  const size = l.area.value > 0 ? formatArea(l.area.value, l.area.unit) : null;
  // Lead with the price when there is one; otherwise the size is the most useful number.
  const headline = priced ? priceLabel(l) : (size ?? "Price on request");
  const facts = [
    priced ? size : null,
    l.specs.powerKva ? `${l.specs.powerKva.toLocaleString("en-IN")} kVA` : null,
    `${ASSET_TYPES[l.assetType].label} ${DEAL_LABEL[l.dealType] ?? `· ${DEAL_TYPES[l.dealType]}`}`,
  ].filter(Boolean) as string[];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-paper shadow-[var(--shadow-card)] ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)]">
      <div className="relative overflow-hidden bg-sand">
        <PropertyCover
          photos={l.photos}
          type={l.assetType}
          title={l.title}
          priority={priority}
          className="aspect-[16/10] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {badge && (
          <span className={`absolute top-3 left-3 chip font-semibold shadow-sm ${badge.tone}`}>
            {badge.icon && <BadgeCheck className="size-3.5" aria-hidden />}
            {badge.text}
          </span>
        )}
        <div className="absolute top-2.5 right-2.5 z-10">
          <SaveButton item={{ id: l.id, slug: l.slug, title: l.title }} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pt-3 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[22px] leading-tight font-bold tracking-tight text-ink">
            {headline}
            {!priced && size && <span className="ml-2 inline-block align-middle text-xs font-semibold tracking-normal whitespace-nowrap text-muted">Price on request</span>}
          </p>
          <div className="relative z-10 -mr-1 shrink-0">
            <CompareToggle id={l.id} slug={l.slug} title={l.title} />
          </div>
        </div>
        <p className="mt-1 truncate text-[15px] text-ink">
          {facts.map((f, i) => (
            <span key={f} className={i < facts.length - 1 ? "font-semibold" : ""}>
              {i > 0 && <span className="mx-1.5 font-normal text-line-strong" aria-hidden>|</span>}
              {f}
            </span>
          ))}
        </p>
        <h3 className="mt-1.5 line-clamp-1 text-[15px] font-normal text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:z-0 focus:outline-none">
            {l.title}
            {place && <span className="text-muted">, {place}</span>}
          </Link>
        </h3>
        {fit && (
          <div className="mt-3 space-y-2 border-t border-line pt-3">
            <FitBar fit={fit} />
            <FitChips items={fit.items} />
          </div>
        )}
        <p className="mt-auto truncate pt-2 text-[11px] font-medium tracking-wide text-muted uppercase">
          {l.developer ?? `Posted by ${POSTED_BY[l.postedBy].toLowerCase()}`}
        </p>
      </div>
    </article>
  );
}

const DEAL_LABEL: Partial<Record<Listing["dealType"], string>> = { sale: "for sale", lease: "for lease" };

/** One badge, most useful first: real interest, then newness, verification, freshness. */
function statusBadge(l: Listing, proof?: string): { text: string; tone: string; icon?: boolean } | null {
  if (proof) return { text: proof, tone: "bg-accent text-white" };
  // Migrated records carry the old site's last-update date, not a listing date, so they are never "New".
  if (!l.source && daysSince(l.createdAt) < 14) return { text: "New", tone: "bg-accent text-white" };
  if (l.verification.level > 0) return { text: "Verified", tone: "bg-paper text-ok", icon: true };
  const d = Math.floor(daysSince(l.refreshedAt));
  if (d < 30) return { text: d < 1 ? "Updated today" : `Updated ${d} ${d === 1 ? "day" : "days"} ago`, tone: "bg-paper text-ink" };
  return null;
}
