import { AREA_UNITS } from "./constants";
import type { Listing, PriceBasis } from "./types";

/** ₹ in Indian notation: 4.5 Cr, 85 L, 42,000. */
export function inr(amount: number, opts: { compact?: boolean } = {}): string {
  const compact = opts.compact ?? true;
  if (compact && amount >= 1e7) return `₹${trim(amount / 1e7)} Cr`;
  if (compact && amount >= 1e5) return `₹${trim(amount / 1e5)} L`;
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function trim(n: number) {
  return n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(2).replace(/\.?0+$/, "");
}

export function areaSqft(l: Pick<Listing, "area">): number {
  return l.area.value * AREA_UNITS[l.area.unit].sqft;
}

/** A zero amount means the lister hasn't published a price. */
export const hasPrice = (l: Pick<Listing, "price">) => l.price.amount > 0;
/** A zero area means the size wasn't given (common for migrated park records). */
export const hasArea = (l: Pick<Listing, "area">) => l.area.value > 0;

export function formatArea(value: number, unit: keyof typeof AREA_UNITS): string {
  if (!value) return "Size on request";
  return `${value.toLocaleString("en-IN")} ${AREA_UNITS[unit].label}`;
}

/** Secondary representation: acres for big land, sq ft otherwise. */
export function altArea(l: Pick<Listing, "area">): string | null {
  if (!hasArea(l)) return null;
  const sqft = areaSqft(l);
  if (l.area.unit !== "acre" && sqft >= 43560 / 2) return `${(sqft / 43560).toFixed(2)} acre`;
  if (l.area.unit !== "sqft") return `${Math.round(sqft).toLocaleString("en-IN")} sq ft`;
  return null;
}

const BASIS_SUFFIX: Record<PriceBasis, string> = {
  total: "",
  per_sqft: "/sq ft",
  per_acre: "/acre",
  per_sqft_month: "/sq ft/mo",
};

export function priceLabel(l: Pick<Listing, "price">): string {
  if (!hasPrice(l)) return "Price on request";
  const compact = l.price.basis === "total" || l.price.basis === "per_acre";
  return `${inr(l.price.amount, { compact })}${BASIS_SUFFIX[l.price.basis]}`;
}

/** Total ticket size (sale) or monthly rent (lease), in rupees. NaN when price or size is unknown. */
export function totalPrice(l: Pick<Listing, "price" | "area">): number {
  if (!hasPrice(l)) return NaN;
  if (l.price.basis !== "total" && !hasArea(l)) return NaN;
  const sqft = areaSqft(l);
  switch (l.price.basis) {
    case "total":
      return l.price.amount;
    case "per_sqft":
    case "per_sqft_month":
      return l.price.amount * sqft;
    case "per_acre":
      return l.price.amount * (sqft / 43560);
  }
}

export type Rates =
  | { kind: "lease"; perSqftMonth: number; monthly?: number }
  | { kind: "sale"; total: number; perSqft?: number; perAcre?: number };

/**
 * Normalised rates so every listing can be compared like-for-like.
 * Undefined when there's no price; per-area figures are left out when the size is unknown.
 */
export function normalisedRates(l: Pick<Listing, "price" | "area" | "dealType">): Rates | undefined {
  if (!hasPrice(l)) return undefined;
  const sqft = areaSqft(l);
  const total = totalPrice(l);
  if (l.price.basis === "per_sqft_month") {
    return { kind: "lease", perSqftMonth: l.price.amount, monthly: Number.isFinite(total) ? total : undefined };
  }
  if (!Number.isFinite(total)) return undefined;
  return sqft > 0 ? { kind: "sale", total, perSqft: total / sqft, perAcre: total / (sqft / 43560) } : { kind: "sale", total };
}

/** One-line normalised rate, e.g. "₹4.2 L /month" or "₹1,250/sq ft · ₹5.4 Cr/acre". */
export function ratesLabel(l: Pick<Listing, "price" | "area" | "dealType">): string {
  const r = normalisedRates(l);
  if (!r) return "—";
  if (r.kind === "lease") return r.monthly !== undefined ? `${inr(r.monthly)} /month` : `${inr(r.perSqftMonth, { compact: false })}/sq ft/mo`;
  if (r.perSqft === undefined || r.perAcre === undefined) return inr(r.total);
  return `${inr(r.perSqft, { compact: false })}/sq ft · ${inr(r.perAcre)}/acre`;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const days = Math.floor((now - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function waLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function waShare(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function daysSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 86_400_000;
}
