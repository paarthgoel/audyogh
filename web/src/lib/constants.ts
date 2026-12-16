import type { AreaUnit, AssetType, CluStatus, DealType, Pollution, PostedBy, TitleType } from "./types";

export const ASSET_TYPES: Record<AssetType, { label: string; plural: string; slug: string }> = {
  land: { label: "Industrial land", plural: "Industrial land", slug: "industrial-land" },
  shed: { label: "Factory / shed", plural: "Factories & sheds", slug: "factory-shed" },
  warehouse: { label: "Warehouse", plural: "Warehouses", slug: "warehouse" },
  park_plot: { label: "Park plot", plural: "Industrial park plots", slug: "park-plot" },
  built_to_suit: { label: "Built-to-suit", plural: "Built-to-suit", slug: "built-to-suit" },
};

export const DEAL_TYPES: Record<DealType, string> = {
  sale: "For sale",
  lease: "For lease",
  allotment: "IDC allotment",
};

export const POSTED_BY: Record<PostedBy, string> = {
  owner: "Owner",
  developer: "Developer",
  broker: "Broker",
  idc: "IDC / Govt",
};

export const POLLUTION: Record<Pollution, { label: string; className: string }> = {
  white: { label: "White", className: "bg-white text-ink ring-1 ring-line" },
  green: { label: "Green", className: "bg-emerald-100 text-emerald-800" },
  orange: { label: "Orange", className: "bg-orange-100 text-orange-800" },
  red: { label: "Red", className: "bg-red-100 text-red-800" },
};

export const TITLE_TYPES: Record<TitleType, string> = {
  freehold: "Freehold",
  idc_leasehold: "IDC leasehold (99 yr)",
  private_leasehold: "Private leasehold",
  agricultural: "Agricultural (needs conversion)",
};

export const CLU_STATUS: Record<CluStatus, { label: string; ok: boolean }> = {
  industrial_zone: { label: "Industrial zone", ok: true },
  clu_approved: { label: "CLU approved", ok: true },
  clu_applied: { label: "CLU applied", ok: false },
  not_converted: { label: "Not converted", ok: false },
};

export const AREA_UNITS: Record<AreaUnit, { label: string; sqft: number }> = {
  sqft: { label: "sq ft", sqft: 1 },
  sqm: { label: "sq m", sqft: 10.7639 },
  sqyd: { label: "sq yd", sqft: 9 },
  acre: { label: "acre", sqft: 43560 },
  hectare: { label: "hectare", sqft: 107639 },
  // Bigha varies by state; this is the common Gujarat/UP-west value. Shown with a caveat in the UI.
  bigha: { label: "bigha", sqft: 17424 },
  guntha: { label: "guntha", sqft: 1089 },
};

export interface Cluster {
  slug: string;
  name: string;
  state: string;
  blurb: string;
  lat: number;
  lng: number;
}

export const CLUSTERS: Cluster[] = [
  { slug: "pune-chakan", name: "Pune – Chakan", state: "Maharashtra", blurb: "Auto & engineering belt on the Pune–Nashik highway; MIDC Chakan phases I–V.", lat: 18.76, lng: 73.86 },
  { slug: "chennai-sriperumbudur", name: "Chennai – Sriperumbudur", state: "Tamil Nadu", blurb: "Electronics and auto cluster along NH48 with SIPCOT parks.", lat: 12.97, lng: 79.95 },
  { slug: "ncr-manesar-bawal", name: "NCR – Manesar – Bawal", state: "Haryana", blurb: "Auto components and logistics on the Delhi–Jaipur corridor; HSIIDC estates.", lat: 28.2, lng: 76.65 },
  { slug: "ahmedabad-sanand", name: "Ahmedabad – Sanand", state: "Gujarat", blurb: "Auto, engineering and semiconductor investments; GIDC estates.", lat: 22.99, lng: 72.38 },
  { slug: "mumbai-bhiwandi", name: "Mumbai – Bhiwandi", state: "Maharashtra", blurb: "India's largest warehousing hub serving the Mumbai metro.", lat: 19.3, lng: 73.06 },
];

export const clusterBySlug = (slug: string) => CLUSTERS.find((c) => c.slug === slug);

export const VERIFICATION_LEVELS = [
  { level: 0, label: "Unverified", short: "Unverified", desc: "Lister phone confirmed only." },
  { level: 1, label: "KYC verified", short: "KYC", desc: "Lister identity and phone confirmed; RERA number for brokers." },
  { level: 2, label: "Documents verified", short: "Docs", desc: "Title, 7/12 or khatauni, encumbrance and CLU reviewed by Audyogh." },
  { level: 3, label: "Site verified", short: "Site", desc: "Audyogh visited the site; dated, geotagged photos." },
] as const;

/** Minimum count before a social-proof number is shown, so listings never display "0 interested". */
export const SOCIAL_PROOF_MIN = 3;

export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "";
