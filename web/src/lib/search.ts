import { ASSET_TYPES, DEAL_TYPES, POSTED_BY } from "./constants";
import { areaSqft, totalPrice } from "./format";
import type { AssetType, DealType, Listing, Pollution, PostedBy } from "./types";

export interface SearchQuery {
  q?: string;
  cluster?: string;
  asset?: AssetType;
  deal?: DealType;
  minSqft?: number;
  maxSqft?: number;
  maxBudget?: number; // rupees: total for sale, monthly rent for lease
  minKva?: number;
  pollution?: Pollution;
  minLevel?: number;
  postedBy?: PostedBy;
  sort?: "relevance" | "newest" | "price_asc" | "price_desc" | "size_desc";
  view?: "list" | "map";
}

type Raw = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const pick = <T extends string>(v: string | undefined, allowed: readonly T[]) => (v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined);

/** Parse URL params against allow-lists only — never pass raw input to a query (v1 NoSQL injection). */
export function parseQuery(sp: Raw): SearchQuery {
  return {
    q: one(sp.q)?.slice(0, 80),
    cluster: one(sp.cluster)?.slice(0, 60),
    asset: pick(one(sp.asset), Object.keys(ASSET_TYPES) as AssetType[]),
    deal: pick(one(sp.deal), Object.keys(DEAL_TYPES) as DealType[]),
    minSqft: num(sp.minSqft),
    maxSqft: num(sp.maxSqft),
    maxBudget: num(sp.maxBudget),
    minKva: num(sp.minKva),
    pollution: pick(one(sp.pollution), ["white", "green", "orange", "red"] as const),
    minLevel: num(sp.minLevel),
    postedBy: pick(one(sp.postedBy), Object.keys(POSTED_BY) as PostedBy[]),
    sort: pick(one(sp.sort), ["relevance", "newest", "price_asc", "price_desc", "size_desc"] as const),
    view: pick(one(sp.view), ["list", "map"] as const),
  };
}

export function toSearchParams(q: SearchQuery): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== "") p.set(k, String(v));
  return p.toString();
}

export function filterListings(all: Listing[], q: SearchQuery): Listing[] {
  const terms = q.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  let out = all.filter((l) => {
    if (q.cluster && l.clusterSlug !== q.cluster) return false;
    if (q.asset && l.assetType !== q.asset) return false;
    if (q.deal && l.dealType !== q.deal) return false;
    const sqft = areaSqft(l);
    if (q.minSqft && sqft < q.minSqft) return false;
    if (q.maxSqft && sqft > q.maxSqft) return false;
    if (q.maxBudget && totalPrice(l) > q.maxBudget) return false;
    if (q.minKva && (l.specs.powerKva ?? 0) < q.minKva) return false;
    if (q.pollution && !l.specs.pollutionAllowed?.includes(q.pollution)) return false;
    if (q.minLevel && l.verification.level < q.minLevel) return false;
    if (q.postedBy && l.postedBy !== q.postedBy) return false;
    if (terms.length) {
      const hay = `${l.title} ${l.summary} ${l.city} ${l.district} ${l.state} ${l.address}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const sort = q.sort ?? "relevance";
  out = [...out].sort((a, b) => {
    switch (sort) {
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      case "price_asc":
        return totalPrice(a) - totalPrice(b);
      case "price_desc":
        return totalPrice(b) - totalPrice(a);
      case "size_desc":
        return areaSqft(b) - areaSqft(a);
      default: {
        // Relevance: verification level first, then freshness.
        const lv = b.verification.level - a.verification.level;
        return lv !== 0 ? lv : b.refreshedAt.localeCompare(a.refreshedAt);
      }
    }
  });
  return out;
}

/** Listings untouched for 90+ days are flagged stale (PRD §6). */
export const isStale = (l: Listing) => Date.now() - new Date(l.refreshedAt).getTime() > 90 * 86_400_000;
