import { ASSET_TYPES, DEAL_TYPES, POSTED_BY } from "./constants";
import { areaSqft, totalPrice } from "./format";
import { fitFor, withinReach, type Fit, type Place } from "./brief";
import type { AssetType, DealType, Listing, Pollution, PostedBy } from "./types";

export interface SearchQuery {
  q?: string;
  cluster?: string;
  state?: string;
  asset?: AssetType;
  deal?: DealType;
  minSqft?: number;
  maxSqft?: number;
  maxBudget?: number; // rupees: total for sale, monthly rent for lease
  minKva?: number;
  pollution?: Pollution;
  minLevel?: number;
  postedBy?: PostedBy;
  // Requirement brief (src/lib/brief.ts). In fit mode, criteria are scored instead of filtered.
  brief?: string;
  fit?: "on";
  near?: string; // place key from buildPlaces()
  within?: number; // km
  maxHwKm?: number;
  ready?: "1";
  sort?: "fit" | "relevance" | "newest" | "price_asc" | "price_desc" | "size_desc";
  view?: "list" | "map";
  page?: number;
}

export const PAGE_SIZE = 24;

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
    // Compared by equality against in-memory listings only, never used in a database query.
    state: one(sp.state)?.slice(0, 60),
    asset: pick(one(sp.asset), Object.keys(ASSET_TYPES) as AssetType[]),
    deal: pick(one(sp.deal), Object.keys(DEAL_TYPES) as DealType[]),
    minSqft: num(sp.minSqft),
    maxSqft: num(sp.maxSqft),
    maxBudget: num(sp.maxBudget),
    minKva: num(sp.minKva),
    pollution: pick(one(sp.pollution), ["white", "green", "orange", "red"] as const),
    minLevel: num(sp.minLevel),
    postedBy: pick(one(sp.postedBy), Object.keys(POSTED_BY) as PostedBy[]),
    brief: one(sp.brief)?.slice(0, 300),
    fit: pick(one(sp.fit), ["on"] as const),
    // Looked up in an in-memory place map only, never used in a database query.
    near: one(sp.near)?.toLowerCase().slice(0, 60),
    within: num(sp.within) ? Math.min(num(sp.within)!, 500) : undefined,
    maxHwKm: num(sp.maxHwKm) ? Math.min(num(sp.maxHwKm)!, 200) : undefined,
    ready: pick(one(sp.ready), ["1"] as const),
    sort: pick(one(sp.sort), ["fit", "relevance", "newest", "price_asc", "price_desc", "size_desc"] as const),
    view: pick(one(sp.view), ["list", "map"] as const),
    page: num(sp.page) ? Math.min(Math.floor(num(sp.page)!), 500) : undefined,
  };
}

export function toSearchParams(q: SearchQuery): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== "") p.set(k, String(v));
  return p.toString();
}

export interface Ranked {
  listings: Listing[];
  /** Fit per listing id, when the query is in fit mode. */
  fit: Record<string, Fit>;
}

/**
 * Fit mode (a requirement brief): deal, type, state, cluster, keyword and distance (2× the radius) still filter;
 * size, power, category, highway, possession and verification are scored instead, so near misses stay visible
 * and listings that don't state a fact aren't silently dropped. Results sort by fit unless another sort is chosen.
 */
export function rankListings(all: Listing[], q: SearchQuery, places: Map<string, Place>): Ranked {
  if (q.fit !== "on") return { listings: filterListings(all, q, places), fit: {} };
  const loose: SearchQuery = { ...q, asset: undefined, deal: undefined, minSqft: undefined, maxSqft: undefined, minKva: undefined, pollution: undefined, maxHwKm: undefined, ready: undefined, minLevel: undefined, sort: q.sort === "fit" || !q.sort ? "relevance" : q.sort };
  const pool = filterListings(all, loose, places);
  const fit: Record<string, Fit> = {};
  for (const l of pool) {
    const f = fitFor(l, q, places);
    if (f) fit[l.id] = f;
  }
  if (!q.sort || q.sort === "fit") {
    // Stable sort keeps the relevance order (verified, photos, fresh) among equal scores.
    pool.sort((a, b) => (fit[b.id]?.score ?? 0) - (fit[a.id]?.score ?? 0));
  }
  return { listings: pool, fit };
}

export function filterListings(all: Listing[], q: SearchQuery, places?: Map<string, Place>): Listing[] {
  const terms = q.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  let out = all.filter((l) => {
    if (q.near && places && !withinReach(l, q, places)) return false;
    if (q.maxHwKm && !(l.distancesKm.highway !== undefined && l.distancesKm.highway <= q.maxHwKm)) return false;
    if (q.ready && l.specs.possession !== "ready") return false;
    if (q.cluster && l.clusterSlug !== q.cluster) return false;
    if (q.state && l.state.toLowerCase() !== q.state.toLowerCase()) return false;
    if (q.asset && l.assetType !== q.asset) return false;
    if (q.deal && l.dealType !== q.deal) return false;
    const sqft = areaSqft(l);
    if ((q.minSqft || q.maxSqft) && !sqft) return false; // size on request can't be shown to fit
    if (q.minSqft && sqft < q.minSqft) return false;
    if (q.maxSqft && sqft > q.maxSqft) return false;
    // Unpriced listings can't be shown to fit a budget, so a budget filter leaves them out.
    if (q.maxBudget && !(totalPrice(l) <= q.maxBudget)) return false;
    if (q.minKva && (l.specs.powerKva ?? 0) < q.minKva) return false;
    if (q.pollution && !l.specs.pollutionAllowed?.includes(q.pollution)) return false;
    if (q.minLevel && l.verification.level < q.minLevel) return false;
    if (q.postedBy && l.postedBy !== q.postedBy) return false;
    if (terms.length) {
      const hay = `${l.title} ${l.summary} ${l.city} ${l.district} ${l.state} ${l.address} ${l.developer ?? ""} ${l.category ?? ""}`.toLowerCase();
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
        return byPrice(a, b, 1);
      case "price_desc":
        return byPrice(a, b, -1);
      case "size_desc":
        return areaSqft(b) - areaSqft(a);
      default: {
        // Relevance: verification level first, then listings with real photos, then freshness.
        const lv = b.verification.level - a.verification.level;
        if (lv !== 0) return lv;
        const ph = Number(!!b.photos?.length) - Number(!!a.photos?.length);
        return ph !== 0 ? ph : b.refreshedAt.localeCompare(a.refreshedAt);
      }
    }
  });
  return out;
}

/** Price sort with "price on request" always last, whichever direction. */
function byPrice(a: Listing, b: Listing, dir: 1 | -1) {
  const pa = totalPrice(a);
  const pb = totalPrice(b);
  if (Number.isNaN(pa) || Number.isNaN(pb)) return Number(Number.isNaN(pa)) - Number(Number.isNaN(pb));
  return (pa - pb) * dir;
}

export function paginate<T>(items: T[], page = 1) {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), page: current, pages };
}

/** Listings untouched for 90+ days are flagged stale (PRD §6). */
export const isStale = (l: Listing) => Date.now() - new Date(l.refreshedAt).getTime() > 90 * 86_400_000;
