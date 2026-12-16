import { ASSET_TYPES, CLUSTERS, DEAL_TYPES } from "./constants";
import { areaSqft } from "./format";
import type { SearchQuery } from "./search";
import type { AssetType, Listing, Pollution } from "./types";

/**
 * Requirement brief and fit score.
 *
 * A brief is the buyer's requirement in their own words ("40–60k sq ft shed near Chennai, 750 kVA, orange category").
 * parseBrief() turns it into ordinary search params, so every criterion stays visible and editable as a chip.
 * fitFor() scores a listing against those criteria and explains each one.
 *
 * Rules:
 *  - Unknown data never counts as a pass. A listing that doesn't state its power gets "?" for power, scored as 0.
 *  - Only criteria the buyer asked for are scored.
 *  - The parser is deterministic (no model call): what it recognises is shown back as chips, so it is never a black box.
 */

// ---------- places ----------

export interface Place {
  key: string; // URL value, lower-case
  label: string;
  lat: number;
  lng: number;
  kind: "cluster" | "district" | "city" | "state";
}

/** Everyday names for the launch clusters and big industrial towns that aren't district names. */
const ALIASES: Record<string, string> = {
  chennai: "chennai-sriperumbudur",
  sriperumbudur: "chennai-sriperumbudur",
  oragadam: "chennai-sriperumbudur",
  pune: "pune-chakan",
  chakan: "pune-chakan",
  ncr: "ncr-manesar-bawal",
  delhi: "ncr-manesar-bawal",
  "delhi ncr": "ncr-manesar-bawal",
  manesar: "ncr-manesar-bawal",
  bawal: "ncr-manesar-bawal",
  gurgaon: "ncr-manesar-bawal",
  ahmedabad: "ahmedabad-sanand",
  sanand: "ahmedabad-sanand",
  mumbai: "mumbai-bhiwandi",
  bhiwandi: "mumbai-bhiwandi",
};

/** Places a brief can name: launch clusters (and their everyday names), then every district and town with listings. */
export function buildPlaces(listings: Listing[]): Map<string, Place> {
  const places = new Map<string, Place>();
  for (const [alias, slug] of Object.entries(ALIASES)) {
    const c = CLUSTERS.find((x) => x.slug === slug);
    if (c)
      places.set(alias, {
        key: alias,
        label: alias === "ncr" ? "NCR" : title(alias),
        lat: c.lat,
        lng: c.lng,
        kind: "cluster",
      });
  }
  const sums = new Map<
    string,
    { lat: number; lng: number; n: number; label: string; kind: Place["kind"] }
  >();
  for (const l of listings) {
    if (l.approxLocation) continue;
    for (const [name, kind] of [
      [l.district, "district"],
      [l.city, "city"],
    ] as const) {
      const key = name?.trim().toLowerCase();
      if (!key || key.length < 3 || places.has(key)) continue;
      const s = sums.get(key) ?? {
        lat: 0,
        lng: 0,
        n: 0,
        label: name.trim(),
        kind,
      };
      s.lat += l.lat;
      s.lng += l.lng;
      s.n++;
      sums.set(key, s);
    }
  }
  for (const [key, s] of sums)
    places.set(key, {
      key,
      label: s.label,
      lat: s.lat / s.n,
      lng: s.lng / s.n,
      kind: s.kind,
    });
  // States last, so "Ahmedabad, Gujarat" resolves to Ahmedabad. A state becomes a state filter, not a radius.
  for (const l of listings) {
    const key = l.state.trim().toLowerCase();
    if (key && !places.has(key))
      places.set(key, {
        key,
        label: l.state.trim(),
        lat: l.lat,
        lng: l.lng,
        kind: "state",
      });
  }
  return places;
}

export function km(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) *
      Math.cos(b.lat * r) *
      Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// ---------- parsing ----------

export interface ParsedBrief {
  query: SearchQuery;
  /** Phrases recognised, for the "we understood" line. */
  understood: string[];
}

const SQFT_PER: Record<string, number> = {
  sqft: 1,
  sqm: 10.7639,
  acre: 43_560,
  hectare: 107_639,
};

function unitOf(u: string): keyof typeof SQFT_PER | undefined {
  const s = u.toLowerCase().replace(/[\s.]/g, "");
  if (/^(sqft|sft|sqfeet|squarefeet|squarefoot|ft2|sf)$/.test(s)) return "sqft";
  if (
    /^(sqm|sqmt|sqmtr|sqmeters?|sqmetres?|squaremeters?|squaremetres?|m2)$/.test(
      s,
    )
  )
    return "sqm";
  if (/^acres?$/.test(s)) return "acre";
  if (/^(hectares?|ha)$/.test(s)) return "hectare";
  return undefined;
}

/** "40", "40k", "1.5 lakh", "40,000" → number. */
function amount(n: string, mult?: string) {
  const v = Number(n.replace(/,/g, ""));
  const m = (mult ?? "").toLowerCase();
  return (
    v *
    (m === "k"
      ? 1_000
      : m === "l" || m.startsWith("lakh") || m.startsWith("lac")
        ? 100_000
        : m === "cr" || m.startsWith("crore")
          ? 10_000_000
          : 1)
  );
}

const NUM = String.raw`(\d[\d,]*(?:\.\d+)?)\s*(k|l|lakh|lakhs|lac|lacs)?`;
const UNIT = String.raw`(sq\.?\s*ft|sqft|sft|square\s*f(?:ee|oo)t|sq\.?\s*m(?:tr|eters?|etres?)?|sqm|square\s*met(?:er|re)s?|acres?|hectares?|ha)\b`;

export function parseBrief(
  text: string,
  places: Map<string, Place>,
): ParsedBrief {
  const t = ` ${text.toLowerCase().replace(/[–—]/g, "-")} `;
  const q: SearchQuery = { fit: "on", brief: text.trim().slice(0, 300) };
  const understood: string[] = [];

  // Deal
  if (/\b(lease|rent|rental|leasing|to let)\b/.test(t)) {
    q.deal = "lease";
    understood.push("lease");
  } else if (/\b(buy|purchase|sale|own|freehold)\b/.test(t)) {
    q.deal = "sale";
    understood.push("buy");
  } else if (/\ballot(ment|ted)?\b/.test(t)) {
    q.deal = "allotment";
    understood.push("allotment");
  }

  // Asset type: the most specific phrase wins.
  const assets: [RegExp, AssetType][] = [
    [/\b(built[\s-]?to[\s-]?suit|bts)\b/, "built_to_suit"],
    [
      /\b(warehouse|warehousing|godown|3pl|fulfil+ment cent(er|re)|distribution cent(er|re))\b/,
      "warehouse",
    ],
    [
      /\b(shed|factory|factories|peb|plant building|manufacturing unit|industrial building)\b/,
      "shed",
    ],
    [
      /\b(park plot|plot in (an? )?(industrial )?park|industrial park|midc|gidc|sipcot|hsiidc|ksiadc|riico|apiic|tsiic)\b/,
      "park_plot",
    ],
    [/\b(land|plot|acreage)\b/, "land"],
  ];
  const asset = assets.find(([re]) => re.test(t));
  if (asset) {
    q.asset = asset[1];
    understood.push(asset[1].replace(/_/g, " "));
  }

  // Size: ranges first ("40-60k sq ft", "2 to 5 acres"), then single values ("50,000 sq ft", "at least 5 acres").
  const range = new RegExp(`${NUM}\\s*(?:-|to)\\s*${NUM}\\s*${UNIT}`).exec(t);
  const single = range
    ? null
    : new RegExp(
        `(at least|minimum|min\\.?|over|above|more than|up to|upto|max(?:imum)?|under|below|less than|about|around|approx\\.?|~)?\\s*${NUM}\\s*${UNIT}`,
      ).exec(t);
  if (range) {
    const unit = unitOf(range[5])!;
    // "40-60k": the multiplier on the second number applies to both.
    const a = amount(range[1], range[2] ?? range[4]) * SQFT_PER[unit];
    const b = amount(range[3], range[4]) * SQFT_PER[unit];
    q.minSqft = Math.round(Math.min(a, b));
    q.maxSqft = Math.round(Math.max(a, b));
    understood.push(range[0].trim());
  } else if (single) {
    const unit = unitOf(single[4]);
    if (unit) {
      const v = amount(single[2], single[3]) * SQFT_PER[unit];
      const word = single[1] ?? "";
      if (/least|min|over|above|more/.test(word)) q.minSqft = Math.round(v);
      else if (/up|max|under|below|less/.test(word)) q.maxSqft = Math.round(v);
      else {
        q.minSqft = Math.round(v * 0.8);
        q.maxSqft = Math.round(v * 1.25);
      }
      understood.push(single[0].trim());
    }
  }

  // Power
  const power = /(\d[\d,]*(?:\.\d+)?)\s*(kva|kw|mva|mw)\b/.exec(t);
  if (power) {
    const v =
      Number(power[1].replace(/,/g, "")) * (/^m/.test(power[2]) ? 1000 : 1);
    q.minKva = Math.round(v);
    understood.push(power[0]);
  }

  // Pollution category
  const cat =
    /\b(white|green|orange|red)\b(?:\s*(?:category|cat\.?|industry|unit))?/.exec(
      t,
    );
  if (cat && /(category|cat\b|pollution|cpcb|industry|unit)/.test(t)) {
    q.pollution = cat[1] as Pollution;
    understood.push(`${cat[1]} category`);
  }

  // Highway
  const hw =
    /within\s*(\d+)\s*km\s*(?:of|from)\s*(?:the\s*)?(?:highway|nh|national highway|expressway)/.exec(
      t,
    );
  if (hw) {
    q.maxHwKm = Number(hw[1]);
    understood.push(hw[0]);
  } else if (
    /\b(on|near|close to|next to|abutting|touching)\s*(the\s*)?(highway|nh[\s-]?\d*|national highway|expressway)\b/.test(
      t,
    )
  ) {
    q.maxHwKm = 5;
    understood.push("near a highway");
  }

  // Timing
  if (
    /\b(ready|immediate|immediately|asap|move[\s-]?in now|operational|plug[\s-]?and[\s-]?play)\b/.test(
      t,
    )
  ) {
    q.ready = "1";
    understood.push("ready to move");
  }

  // Verification
  if (/\bverified\b/.test(t)) {
    q.minLevel = 1;
    understood.push("verified");
  }

  // Place: "within 30 km of X" sets the radius; otherwise the longest known place name in the text.
  const radius = /within\s*(\d+)\s*km\s*(?:of|from)\s*/.exec(t);
  const names = [...places.keys()].sort((a, b) => b.length - a.length);
  const named = (n: string) =>
    new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(t);
  const hit = names.find((n) => places.get(n)!.kind !== "state" && named(n));
  const state = names.find((n) => places.get(n)!.kind === "state" && named(n));
  if (state && !hit) {
    q.state = places.get(state)!.label;
    understood.push(`in ${places.get(state)!.label}`);
  }
  if (hit) {
    q.near = hit;
    q.within =
      radius && !hw
        ? Number(radius[1])
        : places.get(hit)!.kind === "cluster"
          ? 60
          : 40;
    understood.push(`near ${places.get(hit)!.label}`);
  }

  return { query: q, understood };
}

// ---------- fit ----------

export type FitStatus = "pass" | "partial" | "fail" | "unknown";

export interface FitItem {
  key:
    | "type"
    | "deal"
    | "location"
    | "size"
    | "power"
    | "pollution"
    | "highway"
    | "ready"
    | "verified";
  label: string;
  status: FitStatus;
  detail: string;
  weight: number;
}

export interface Fit {
  score: number; // 0–100
  items: FitItem[];
}

const WEIGHTS: Record<FitItem["key"], number> = {
  type: 2,
  deal: 2,
  location: 3,
  size: 3,
  power: 2,
  pollution: 2,
  highway: 1,
  ready: 1,
  verified: 1,
};
const VALUE: Record<FitStatus, number> = {
  pass: 1,
  partial: 0.5,
  fail: 0,
  unknown: 0,
};

/** True when the query asks for anything the fit score can judge. */
export const hasFitCriteria = (q: SearchQuery) =>
  !!(
    q.asset ||
    q.deal ||
    q.near ||
    q.minSqft ||
    q.maxSqft ||
    q.minKva ||
    q.pollution ||
    q.maxHwKm ||
    q.ready ||
    q.minLevel
  );

export function fitFor(
  l: Listing,
  q: SearchQuery,
  places: Map<string, Place>,
): Fit | undefined {
  const items: FitItem[] = [];
  const add = (
    key: FitItem["key"],
    label: string,
    status: FitStatus,
    detail: string,
  ) => items.push({ key, label, status, detail, weight: WEIGHTS[key] });

  if (q.asset) {
    const want = q.asset;
    const have = l.assetType;
    const status: FitStatus =
      want === have ? "pass" : SUBSTITUTES[want]?.[have] ? "partial" : "fail";
    add(
      "type",
      "Type",
      status,
      status === "partial"
        ? SUBSTITUTES[want]![have]!
        : `${ASSET_TYPES[have].label}${status === "fail" ? ` · you want ${ASSET_TYPES[want].label.toLowerCase()}` : ""}`,
    );
  }

  if (q.deal) {
    const status: FitStatus =
      q.deal === l.dealType
        ? "pass"
        : q.deal !== "lease" && l.dealType !== "lease"
          ? "partial"
          : "fail";
    add(
      "deal",
      "Deal",
      status,
      `${DEAL_TYPES[l.dealType]}${status !== "pass" ? ` · you want ${DEAL_TYPES[q.deal].toLowerCase()}` : ""}`,
    );
  }

  const place = q.near ? places.get(q.near) : undefined;
  if (place) {
    const within = q.within ?? 40;
    const d = Math.round(km(place, l));
    const where = `${d} km from ${place.label}`;
    if (l.approxLocation)
      add(
        "location",
        "Location",
        "unknown",
        `Exact site not pinned; ${l.district || l.state} is about ${where}`,
      );
    else
      add(
        "location",
        "Location",
        d <= within ? "pass" : d <= within * 1.6 ? "partial" : "fail",
        `${where} (you asked ≤ ${within} km)`,
      );
  }

  if (q.minSqft || q.maxSqft) {
    const want = sizeText(q.minSqft, q.maxSqft);
    const bands = plotBands(l);
    const total = areaSqft(l);
    if (l.assetType === "park_plot" && bands.length) {
      const fits = bands.some(([lo, hi]) =>
        overlaps(
          lo,
          hi === Infinity ? total || Infinity : hi,
          q.minSqft ?? 0,
          q.maxSqft ?? Infinity,
        ),
      );
      const near = bands.some(([lo, hi]) =>
        overlaps(
          lo * 0.7,
          (hi === Infinity ? total || Infinity : hi) * 1.4,
          q.minSqft ?? 0,
          q.maxSqft ?? Infinity,
        ),
      );
      add(
        "size",
        "Plot size",
        fits ? "pass" : near ? "partial" : "fail",
        `Plots offered: ${bandText(bands)} · you need ${want}`,
      );
    } else if (total) {
      const lo = q.minSqft ?? 0;
      const hi = q.maxSqft ?? Infinity;
      const status: FitStatus =
        total >= lo && total <= hi
          ? "pass"
          : total >= lo * 0.75 && total <= hi * 1.5
            ? "partial"
            : total > hi && l.assetType === "land"
              ? "partial"
              : "fail";
      const extra =
        total > hi && l.assetType === "land" && status === "partial"
          ? " · larger than you need, ask about a part"
          : "";
      add(
        "size",
        l.assetType === "park_plot" ? "Park size" : "Size",
        status,
        `${sqftText(total)} · you need ${want}${extra}`,
      );
    } else add("size", "Size", "unknown", `Size not stated · you need ${want}`);
  }

  if (q.minKva) {
    const kva = l.specs.powerKva;
    if (!kva)
      add(
        "power",
        "Power",
        "unknown",
        `Sanctioned load not stated · you need ${q.minKva.toLocaleString("en-IN")} kVA`,
      );
    else
      add(
        "power",
        "Power",
        kva >= q.minKva ? "pass" : kva >= q.minKva * 0.8 ? "partial" : "fail",
        `${kva.toLocaleString("en-IN")} kVA sanctioned · you need ${q.minKva.toLocaleString("en-IN")}`,
      );
  }

  if (q.pollution) {
    const allowed = l.specs.pollutionAllowed;
    const cap = q.pollution[0].toUpperCase() + q.pollution.slice(1);
    if (!allowed?.length)
      add(
        "pollution",
        "Category",
        "unknown",
        `Allowed pollution categories not stated · you need ${cap}`,
      );
    else
      add(
        "pollution",
        "Category",
        allowed.includes(q.pollution) ? "pass" : "fail",
        `${cap} ${allowed.includes(q.pollution) ? "allowed" : `not allowed (up to ${allowed.at(-1)})`}`,
      );
  }

  if (q.maxHwKm) {
    const d = l.distancesKm.highway;
    const name = l.distanceLabels?.highway;
    if (d === undefined)
      add(
        "highway",
        "Highway",
        "unknown",
        `Distance to highway not stated${name ? ` (${name})` : ""}`,
      );
    else
      add(
        "highway",
        "Highway",
        d <= q.maxHwKm ? "pass" : d <= q.maxHwKm * 1.5 ? "partial" : "fail",
        `${d} km to ${name ?? "highway"} · you asked ≤ ${q.maxHwKm} km`,
      );
  }

  if (q.ready) {
    const p = l.specs.possession;
    if (!p) add("ready", "Possession", "unknown", "Possession date not stated");
    else
      add(
        "ready",
        "Possession",
        p === "ready" ? "pass" : p === "3_months" ? "partial" : "fail",
        p === "ready"
          ? "Ready to move"
          : p === "3_months"
            ? "Within 3 months"
            : "Under construction",
      );
  }

  if (q.minLevel)
    add(
      "verified",
      "Verified",
      l.verification.level >= q.minLevel ? "pass" : "fail",
      l.verification.level ? "Verified on Audyogh" : "Not verified yet",
    );

  if (!items.length) return undefined;
  const total = items.reduce((s, i) => s + i.weight, 0);
  const got = items.reduce((s, i) => s + i.weight * VALUE[i.status], 0);
  return { score: Math.round((got / total) * 100), items };
}

/** In fit mode only the location is a hard limit (at twice the radius); everything else is scored, not filtered. */
export function withinReach(
  l: Listing,
  q: SearchQuery,
  places: Map<string, Place>,
) {
  const place = q.near ? places.get(q.near) : undefined;
  return !place || km(place, l) <= (q.within ?? 40) * 2;
}

/** Close substitutes earn half credit, with the reason shown. */
const BUILD = "A plot to build on, not a ready building";
const SUBSTITUTES: Partial<
  Record<AssetType, Partial<Record<AssetType, string>>>
> = {
  shed: {
    park_plot: BUILD,
    land: BUILD,
    warehouse: "A warehouse, not a factory shed",
    built_to_suit: "Built to suit: a shed built to your spec",
  },
  warehouse: {
    park_plot: BUILD,
    land: BUILD,
    shed: "A factory shed, not a warehouse",
    built_to_suit: "Built to suit: a warehouse built to your spec",
  },
  built_to_suit: {
    park_plot: "A plot where a developer could build for you",
    land: "Land where a developer could build for you",
    shed: "An existing shed",
    warehouse: "An existing warehouse",
  },
  land: { park_plot: "A plot inside an industrial park" },
  park_plot: { land: "Standalone land, not inside a park" },
};

// ---------- helpers ----------

/** "2000–5000 sqm", "< 1000 sqm", "> 10000 sqm" → sq ft ranges. */
function plotBands(l: Listing): [number, number][] {
  const out: [number, number][] = [];
  for (const s of l.plotSizes ?? []) {
    const m =
      /^\s*([<>])?\s*([\d,.]+)\s*(?:[-–]\s*([\d,.]+))?\s*(sq\.?\s*m|sqm|sq\.?\s*ft|sqft|acres?)/i.exec(
        s,
      );
    if (!m) continue;
    const f = SQFT_PER[unitOf(m[4]) ?? "sqm"];
    const a = Number(m[2].replace(/,/g, "")) * f;
    const b = m[3] ? Number(m[3].replace(/,/g, "")) * f : a;
    out.push(m[1] === "<" ? [0, a] : m[1] === ">" ? [a, Infinity] : [a, b]);
  }
  return out;
}

const overlaps = (a1: number, a2: number, b1: number, b2: number) =>
  a1 <= b2 && b1 <= a2;

function sqftText(v: number) {
  if (v >= 43_560 * 2)
    return `${(v / 43_560).toLocaleString("en-IN", { maximumFractionDigits: 1 })} acres`;
  return `${Math.round(v).toLocaleString("en-IN")} sq ft`;
}

export function sizeText(min?: number, max?: number) {
  if (min && max) return `${sqftText(min)}–${sqftText(max)}`;
  if (min) return `${sqftText(min)}+`;
  return `up to ${sqftText(max!)}`;
}

function bandText(bands: [number, number][]) {
  const lo = Math.min(...bands.map((b) => b[0]));
  const hi = Math.max(...bands.map((b) => b[1]));
  return hi === Infinity
    ? `${sqftText(lo || 1)} and up`
    : `${sqftText(lo)}–${sqftText(hi)}`;
}

function title(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}
