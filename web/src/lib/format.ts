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

export function formatArea(value: number, unit: keyof typeof AREA_UNITS): string {
  return `${value.toLocaleString("en-IN")} ${AREA_UNITS[unit].label}`;
}

/** Secondary representation: acres for big land, sq ft otherwise. */
export function altArea(l: Pick<Listing, "area">): string | null {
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
  const compact = l.price.basis === "total" || l.price.basis === "per_acre";
  return `${inr(l.price.amount, { compact })}${BASIS_SUFFIX[l.price.basis]}`;
}

/** Total ticket size (sale) or monthly rent (lease), in rupees. */
export function totalPrice(l: Pick<Listing, "price" | "area">): number {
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

/** Normalised rates so every listing can be compared like-for-like. */
export function normalisedRates(l: Pick<Listing, "price" | "area" | "dealType">) {
  const sqft = areaSqft(l);
  const total = totalPrice(l);
  if (l.price.basis === "per_sqft_month") {
    return { perSqftMonth: l.price.amount, monthly: total };
  }
  return { perSqft: total / sqft, perAcre: total / (sqft / 43560), total };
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
