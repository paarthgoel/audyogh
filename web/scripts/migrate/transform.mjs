#!/usr/bin/env node
/**
 * Turn the raw v1 export into Audyogh parks and listings. India only, for now.
 *
 *   LEGACY_BRAND=<old brand name> node scripts/migrate/transform.mjs
 *
 * Input:  .data/legacy-raw.json (from fetch.mjs), data/legacy-images.json (from images.mjs, optional)
 * Output: data/legacy-import.json  { importedAt, users, parks, listings }
 *
 * Migration rules (see docs/PRD.md):
 *  - Every imported listing starts Unverified (level 0) and with zero interest or views. Nothing is invented.
 *  - v1 prices were placeholders (the same ₹1–5 Cr range on 1,000-acre parks), so every price is "on request".
 *  - Sizes that are missing or implausible become "size on request" (area 0).
 *  - Missing coordinates fall back to the average of other projects in the same city or state, flagged approxLocation.
 *  - Vendor names and emails from the old admin are not imported.
 *  - The old brand name never reaches Audyogh: in text it becomes "Audyogh"; as a developer name it is dropped.
 *    LEGACY_BRAND supplies the name so it isn't written into this repo.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RAW = path.join(ROOT, ".data", "legacy-raw.json");
const IMAGES = path.join(ROOT, "data", "legacy-images.json");
const OUT = path.join(ROOT, "data", "legacy-import.json");

const LEGACY_BRAND = process.env.LEGACY_BRAND?.trim();
if (!LEGACY_BRAND) throw new Error("Set LEGACY_BRAND to the old brand name so it can be scrubbed from imported text.");
const esc = LEGACY_BRAND.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const BRAND_COMPANY = new RegExp(`^\\s*${esc}(\\s+(pvt\\.?|private))?(\\s+(ltd\\.?|limited))?\\s*$`, "i");
const BRAND_WORD = new RegExp(`\\b${esc}(\\.com)?\\b`, "gi");
/** "Through <old brand>, buyers get…" → "Through Audyogh, buyers get…". */
const rebrand = (s) => s.replace(BRAND_WORD, (m) => (m === m.toUpperCase() ? "AUDYOGH" : "Audyogh"));
/** A developer name that is just the old brand is not a developer: drop it. */
const developerName = (raw) => (BRAND_COMPANY.test(String(raw ?? "")) ? "" : clean(raw));

const OWNER_ID = "u_audyogh_desk";
const MAX_FAQS = 8;
const MAX_DESC = 8000;

// Mirrors CLUSTERS in src/lib/constants.ts. Projects within CLUSTER_RADIUS_KM join the nearest one.
const CLUSTERS = [
  { slug: "pune-chakan", lat: 18.76, lng: 73.86 },
  { slug: "chennai-sriperumbudur", lat: 12.97, lng: 79.95 },
  { slug: "ncr-manesar-bawal", lat: 28.2, lng: 76.65 },
  { slug: "ahmedabad-sanand", lat: 22.99, lng: 72.38 },
  { slug: "mumbai-bhiwandi", lat: 19.3, lng: 73.06 },
];
const CLUSTER_RADIUS_KM = 60;

const raw = JSON.parse(fs.readFileSync(RAW, "utf8"));
const images = fs.existsSync(IMAGES) ? JSON.parse(fs.readFileSync(IMAGES, "utf8")) : {};

const india = raw.results.filter((r) => r.projectData?.CountryName === "India");
// The sitemap lists a few projects twice; keep the most recently updated record per ProjectID.
const byId = new Map();
for (const r of india) {
  const prev = byId.get(r.projectData.ProjectID);
  if (!prev || (r.projectData.UpdatedOn ?? "") > (prev.projectData.UpdatedOn ?? "")) byId.set(r.projectData.ProjectID, r);
}
const records = [...byId.values()];

// ---------- coordinates ----------
const coords = new Map();
for (const r of records) {
  const c = parseCoords(r.projectData);
  if (c) coords.set(r.projectData.ProjectID, c);
}
const avg = (key) => {
  const groups = new Map();
  for (const r of records) {
    const c = coords.get(r.projectData.ProjectID);
    if (!c) continue;
    const k = key(r.projectData);
    const g = groups.get(k) ?? { lat: 0, lng: 0, n: 0 };
    g.lat += c.lat;
    g.lng += c.lng;
    g.n++;
    groups.set(k, g);
  }
  return (p) => {
    const g = groups.get(key(p));
    return g ? { lat: round(g.lat / g.n, 5), lng: round(g.lng / g.n, 5) } : undefined;
  };
};
const cityAvg = avg((p) => `${p.StateName}|${p.CityName}`);
const stateAvg = avg((p) => p.StateName);

// ---------- build ----------
const users = [
  {
    id: OWNER_ID,
    name: "Audyogh Advisory Desk",
    email: "listings@audyogh.internal",
    phone: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "",
    // Not a login account: no password can match this hash.
    passwordHash: "!",
    role: "lister",
    listerType: "broker",
    company: "Audyogh",
    bio: "Projects curated by the Audyogh advisory team. We connect you with the developer and share current rates on request.",
    kycVerified: true,
    since: "2023-01-01T00:00:00.000Z",
  },
];
const parks = [];
const listings = [];
const slugs = new Set();
let approx = 0;
let skipped = 0;

for (const r of records) {
  const p = r.projectData;
  let loc = coords.get(p.ProjectID);
  let approxLocation = false;
  if (!loc) {
    loc = cityAvg(p) ?? stateAvg(p);
    approxLocation = true;
    if (!loc) {
      skipped++;
      continue;
    }
    approx++;
  }

  const slug = uniqueSlug(slugify(p.ProjectNameURL || p.ProjectName));
  const title = clean(p.ProjectName).replace(/\s+,/g, ",");
  const category = clean(p.CategoryName);
  const ownership = { Private: "private", Government: "government", "Public-Private": "ppp" }[clean(p.ParkOwnershipName)] ?? "private";
  const isPrimary = p.ProjectPropertiesType === "Primary";
  const area = parseArea(p.ProjectSize) ?? parseArea(p.ProjectMaxSize) ?? { value: 0, unit: "acre" };
  const pollution = pollutionAllowed(p.IndustryCategoryName);
  const cluster = nearestCluster(loc);
  const photos = images[p.ProjectID] ?? [];
  const coreInfra = uniq(r.projectCoreInfra.map((x) => clean(x.CoreInfraName)));
  const amenities = uniq(r.projectAmenity.map((x) => clean(x.AmenityName)));
  const updated = p.UpdatedOn ?? raw.fetchedAt;

  const assetType = /land/i.test(category) ? "land" : /factory building/i.test(category) ? "shed" : "park_plot";
  const projectType = clean(p.ProjectType);
  const publicLand = ownership !== "private";
  const dealType = projectType === "Rent" ? "lease" : projectType === "Lease Hold" && publicLand ? "allotment" : "sale";
  const titleType = projectType === "Lease Hold" ? (publicLand ? "idc_leasehold" : "private_leasehold") : projectType === "Rent" ? undefined : "freehold";

  const distancesKm = {};
  const distanceLabels = {};
  const CONN = { "Nearest Highway": "highway", Airport: "airport", "City Nearby": "city", "Railway Station": "rail", "Sea Port": "port", "Nearest Inland Container Depot": "icd" };
  for (const c of r.projectConnectivity) {
    const key = CONN[clean(c.ConnectivityName)];
    if (!key || distancesKm[key] !== undefined) continue;
    if (Number(c.Distance) > 0) distancesKm[key] = round(Number(c.Distance), 1);
    if (clean(c.Description)) distanceLabels[key] = clean(c.Description);
  }

  const parkId = isPrimary ? `p_ind_${p.ProjectID}` : undefined;
  const city = clean(p.LocationName) || clean(p.CityName);
  const district = clean(p.CityName) || city;
  const source = { system: "legacy", id: p.ProjectID };

  if (isPrimary) {
    parks.push({
      id: parkId,
      slug,
      name: title,
      developer: developerName(p.DeveloperName) || "Developer on request",
      ownership,
      clusterSlug: cluster,
      city: district,
      state: clean(p.StateName),
      lat: loc.lat,
      lng: loc.lng,
      totalAcres: area.value ? round(toAcres(area), 2) : 0,
      parkTypes: [category].filter(Boolean),
      pollutionAllowed: pollution ?? [],
      amenities: uniq([...amenities, ...coreInfra]).slice(0, 14),
      incentives: [],
      description: clean(p.ProjectSmallDesc),
      photos,
      approxLocation: approxLocation || undefined,
      source,
    });
  }

  listings.push({
    id: `l_ind_${p.ProjectID}`,
    slug,
    title,
    summary: clean(p.ProjectSmallDesc) || clean(p.MetaDescription) || title,
    description: htmlToText(p.ProjectDescription).slice(0, MAX_DESC) || undefined,
    assetType,
    dealType,
    status: "published",
    ownerId: OWNER_ID,
    postedBy: "broker",
    clusterSlug: cluster,
    city,
    district,
    state: clean(p.StateName),
    address: [clean(p.LocationName), clean(p.CityName), p.LocationPinCode ? String(p.LocationPinCode) : ""].filter(Boolean).join(", "),
    lat: loc.lat,
    lng: loc.lng,
    approxLocation: approxLocation || undefined,
    parkId,
    area,
    price: { amount: 0, basis: dealType === "lease" ? "per_sqft_month" : "total", negotiable: false },
    specs: {
      titleType,
      pollutionAllowed: pollution,
      possession: /ready/i.test(p.PossessionStatus ?? "") ? "ready" : "under_construction",
      water: coreInfra.some((c) => /water/i.test(c)) ? "Water supply in park" : undefined,
    },
    distancesKm,
    distanceLabels,
    highlights: coreInfra.slice(0, 8),
    plotSizes: uniq(r.projectPlots.map((x) => clean(x.PlotTitle))),
    developer: developerName(p.DeveloperName) || undefined,
    category: category || undefined,
    rera: clean(p.ProjectRERANo) || undefined,
    faqs: r.projectFAQs
      .map((f) => ({ q: htmlToText(f.Question), a: htmlToText(f.Answer) }))
      .filter((f) => f.q && f.a)
      .slice(0, MAX_FAQS),
    photos,
    verification: {
      level: 0,
      checks: [
        { key: "phone", label: "Lister phone confirmed", passed: false },
        { key: "kyc", label: "Lister KYC / RERA checked", passed: false },
        { key: "title", label: "Title & encumbrance reviewed", passed: false },
        { key: "clu", label: "Land use (CLU / zone) confirmed", passed: false },
        { key: "site", label: "Site visited, geotagged photos", passed: false },
      ],
    },
    createdAt: updated,
    refreshedAt: updated,
    source,
  });
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ importedAt: raw.fetchedAt, users, parks, listings }, dropEmpty));
const withPhotos = listings.filter((l) => l.photos.length).length;
console.log(
  `India records: ${records.length} → ${parks.length} parks, ${listings.length} listings (${withPhotos} with photos, ${approx} approximate locations, ${skipped} skipped without any location)`,
);
console.log(`Clusters: ${JSON.stringify(count(listings.map((l) => l.clusterSlug || "(none)")))}`);
console.log(`→ ${OUT} (${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB)`);

// ---------- helpers ----------
function clean(s) {
  return rebrand(String(s ?? "").replace(/\s+/g, " ").trim());
}
function uniq(a) {
  return [...new Set(a.filter(Boolean))];
}
function round(n, d) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}
function count(a) {
  const m = {};
  for (const k of a) m[k] = (m[k] ?? 0) + 1;
  return m;
}
function dropEmpty(key, value) {
  if (value === undefined || value === null || value === "") return undefined;
  if (Array.isArray(value) && value.length === 0 && ["photos", "faqs", "plotSizes", "highlights"].includes(key)) return undefined;
  if (value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0 && key === "distanceLabels") return undefined;
  return value;
}
function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
function uniqueSlug(base) {
  let s = base || "project";
  for (let i = 2; slugs.has(s); i++) s = `${base}-${i}`;
  slugs.add(s);
  return s;
}

function parseCoords(p) {
  const nums = `${p.ProjectLatitude ?? ""},${p.ProjectLongitude ?? ""}`.match(/-?\d+\.\d+/g)?.map(Number) ?? [];
  const [lat, lng] = nums;
  if (lat > 6 && lat < 37 && lng > 68 && lng < 98) return { lat: round(lat, 6), lng: round(lng, 6) };
  return undefined;
}

function parseArea(s) {
  const UNITS = [
    [/^acres?$/, "acre"],
    [/^hectares?$|^ha$/, "hectare"],
    [/^sq\.?\s*m(tr|eters?|etres?)?$|^sqm$/, "sqm"],
    [/^sq\.?\s*f(ee)?t$|^sqft$/, "sqft"],
    [/^sq\.?\s*y(ar)?ds?$|^sqyd$/, "sqyd"],
    [/^gunthas?$/, "guntha"],
    [/^bighas?$/, "bigha"],
  ];
  const m = String(s ?? "").trim().toLowerCase().match(/^([\d,]*\.?\d+)\s*(.*)$/);
  if (!m) return undefined;
  const value = Number(m[1].replace(/,/g, ""));
  const unit = UNITS.find(([re]) => re.test(m[2].trim()))?.[1];
  if (!value || !unit) return undefined;
  // "4 sqm" for an industrial project is a data-entry slip, not a size. Treat anything under 100 sq m as unknown.
  if (unit === "sqm" && value < 100) return undefined;
  return { value: round(value, 3), unit };
}
function toAcres(a) {
  const sqft = { acre: 43560, hectare: 107639, sqm: 10.7639, sqft: 1, sqyd: 9, guntha: 1089, bigha: 17424 }[a.unit];
  return (a.value * sqft) / 43560;
}

function pollutionAllowed(s) {
  // v1 stored the highest CPCB category a project permits; lower categories are allowed too.
  const order = ["white", "green", "orange", "red"];
  const i = order.indexOf(clean(s).toLowerCase());
  return i >= 0 ? order.slice(0, i + 1) : undefined;
}

function nearestCluster(loc) {
  let best = "";
  let bestKm = CLUSTER_RADIUS_KM;
  for (const c of CLUSTERS) {
    const km = haversine(loc, c);
    if (km < bestKm) {
      best = c.slug;
      bestKm = km;
    }
  }
  return best;
}
function haversine(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Plain text with paragraph breaks and "• " bullets. The site renders it as text, never as HTML. */
function htmlToText(html) {
  return decode(
    String(html ?? "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "")
      .replace(/<li[^>]*>/gi, "\n• ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|h[1-6]|ul|ol|li|tr)>/gi, "\n")
      .replace(/<(h[1-6])[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[ \t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(BRAND_WORD, (m) => (m === m.toUpperCase() ? "AUDYOGH" : "Audyogh"))
    .trim();
}
function decode(s) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", bull: "•", rarr: "→", deg: "°", times: "×", reg: "®", trade: "™", copy: "©" };
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => named[n.toLowerCase()] ?? m);
}
