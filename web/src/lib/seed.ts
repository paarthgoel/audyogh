/**
 * DEMO DATA ONLY. Every park, listing, company and person here is fictional.
 * Phone numbers use the invalid +91 00000 range so nobody real can be messaged.
 * Interest/view signals are seeded so the social-proof UI can be demonstrated;
 * production must never seed engagement (see docs/PRD.md §5).
 */
import bcrypt from "bcryptjs";
import type { Lead, Listing, Park, Signal, User, Verification } from "./types";

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

export const DEMO_PASSWORD = "audyogh-demo";

function v(level: 0 | 1 | 2 | 3, daysAgo = 12): Verification {
  const at = ago(daysAgo);
  const checks = [
    { key: "phone", label: "Lister phone confirmed", passed: true, at },
    { key: "kyc", label: "Lister KYC / RERA checked", passed: level >= 1, at: level >= 1 ? at : undefined },
    { key: "title", label: "Title & encumbrance reviewed", passed: level >= 2, at: level >= 2 ? at : undefined },
    { key: "clu", label: "Land use (CLU / zone) confirmed", passed: level >= 2, at: level >= 2 ? at : undefined },
    { key: "site", label: "Site visited, geotagged photos", passed: level >= 3, at: level >= 3 ? at : undefined },
  ];
  return { level, checks, verifiedAt: level > 0 ? at : undefined };
}

export function buildSeed() {
  const hash = bcrypt.hashSync(DEMO_PASSWORD, 8);
  const users: User[] = [
    { id: "u_admin", name: "Audyogh Ops", email: "ops@audyogh.demo", phone: "+910000000001", passwordHash: hash, role: "admin", kycVerified: true, since: ago(400) },
    {
      id: "u_broker1", name: "Rohan Kulkarni", email: "rohan@audyogh.demo", phone: "+910000000011", passwordHash: hash, role: "lister", listerType: "broker",
      company: "Sahyadri Industrial Realty (demo)", handle: "sahyadri-realty", rera: "A5XXXXXXXX (demo)",
      bio: "Industrial land and sheds across Chakan, Talegaon and Ranjangaon. 11 years helping auto-component makers find their next plant.",
      clusters: ["pune-chakan", "mumbai-bhiwandi"], kycVerified: true, since: ago(320),
    },
    {
      id: "u_broker2", name: "Meenakshi Raghavan", email: "meenakshi@audyogh.demo", phone: "+910000000012", passwordHash: hash, role: "lister", listerType: "broker",
      company: "Coromandel Estates (demo)", handle: "coromandel-estates", rera: "TN/XXXX/AGENT (demo)",
      bio: "Warehousing and SIPCOT plots on the NH48 corridor for electronics and EV suppliers.",
      clusters: ["chennai-sriperumbudur"], kycVerified: true, since: ago(210),
    },
    {
      id: "u_dev1", name: "Arvind Shah", email: "arvind@audyogh.demo", phone: "+910000000021", passwordHash: hash, role: "lister", listerType: "developer",
      company: "Narmada Logistics Parks (demo)", handle: "narmada-parks", bio: "Developer of Grade A logistics and light-manufacturing parks in Gujarat.",
      clusters: ["ahmedabad-sanand"], kycVerified: true, since: ago(500),
    },
    { id: "u_owner1", name: "Harpreet Singh", email: "harpreet@audyogh.demo", phone: "+910000000031", passwordHash: hash, role: "lister", listerType: "owner", company: "Singh Forgings (demo)", kycVerified: false, since: ago(40) },
  ];

  const parks: Park[] = [
    {
      id: "p_indrayani", slug: "indrayani-auto-park-chakan", name: "Indrayani Auto Park (demo)", developer: "Indrayani Infra (demo)", ownership: "private",
      clusterSlug: "pune-chakan", city: "Chakan", state: "Maharashtra", lat: 18.742, lng: 73.84, totalAcres: 180,
      parkTypes: ["Automobile", "Engineering", "Manufacturing"], pollutionAllowed: ["white", "green", "orange"],
      amenities: ["33 kV substation", "Common effluent treatment", "24×7 security", "Truck parking", "Fire station"],
      incentives: ["Maharashtra PSI 2019 capital subsidy (Zone C)", "Stamp duty exemption for eligible units"],
      description: "A private auto-ancillary park 6 km from Chakan MIDC with ready road and power infrastructure.",
    },
    {
      id: "p_vaigai", slug: "vaigai-electronics-park-sriperumbudur", name: "Vaigai Electronics Park (demo)", developer: "Vaigai Developers (demo)", ownership: "ppp",
      clusterSlug: "chennai-sriperumbudur", city: "Sriperumbudur", state: "Tamil Nadu", lat: 12.955, lng: 79.94, totalAcres: 240,
      parkTypes: ["Electronics", "EV components"], pollutionAllowed: ["white", "green"],
      amenities: ["Dual power feeders", "Plug-and-play sheds", "Worker dormitory", "Rainwater harvesting"],
      incentives: ["TN Electronics policy capital subsidy (demo)", "Electricity tax exemption 5 yrs (demo)"],
      description: "PPP electronics park on NH48 with plug-and-play sheds from 20,000 sq ft.",
    },
    {
      id: "p_aravalli", slug: "aravalli-logistics-hub-bawal", name: "Aravalli Logistics Hub (demo)", developer: "Aravalli Parks (demo)", ownership: "private",
      clusterSlug: "ncr-manesar-bawal", city: "Bawal", state: "Haryana", lat: 28.08, lng: 76.58, totalAcres: 95,
      parkTypes: ["Logistics", "Warehousing"], pollutionAllowed: ["white", "green"],
      amenities: ["Grade A sheds", "12 m clear height", "Dock levellers", "Container yard"],
      incentives: ["Haryana EEP logistics incentives (demo)"],
      description: "Grade A logistics hub 4 km off NH48 with direct access to the Delhi–Mumbai Expressway.",
    },
    {
      id: "p_narmada", slug: "narmada-logistics-park-sanand", name: "Narmada Logistics Park (demo)", developer: "Narmada Logistics Parks (demo)", ownership: "private",
      clusterSlug: "ahmedabad-sanand", city: "Sanand", state: "Gujarat", lat: 22.98, lng: 72.4, totalAcres: 130,
      parkTypes: ["Logistics", "Light manufacturing"], pollutionAllowed: ["white", "green", "orange"],
      amenities: ["66 kV substation", "Gas pipeline", "Central parking", "Canteen"],
      incentives: ["Gujarat Industrial Policy incentives (demo)"],
      description: "Grade A park beside the Sanand GIDC estate with built-to-suit options.",
    },
  ];

  const base = {
    status: "published" as const,
    highlights: [] as string[],
    distancesKm: {},
  };

  const L = (x: Partial<Listing> & Pick<Listing, "id" | "slug" | "title" | "summary" | "assetType" | "dealType" | "ownerId" | "postedBy" | "clusterSlug" | "city" | "district" | "state" | "address" | "lat" | "lng" | "area" | "price" | "specs" | "verification">, created: number, refreshed: number): Listing => ({
    ...base,
    ...x,
    title: `${x.title} (demo)`,
    createdAt: ago(created),
    refreshedAt: ago(refreshed),
  });

  const listings: Listing[] = [
    L({
      id: "l1", slug: "5-acre-industrial-plot-chakan-phase-ii", title: "5 acre industrial plot near MIDC Chakan Phase II",
      summary: "Level, fenced plot on a 60 ft road, 2.5 km from the Pune–Nashik highway. Suits auto-component or engineering units.",
      assetType: "land", dealType: "sale", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "pune-chakan", city: "Chakan", district: "Pune", state: "Maharashtra",
      address: "Nighoje village, Chakan", lat: 18.765, lng: 73.81, area: { value: 5, unit: "acre" }, price: { amount: 32000000, basis: "per_acre", negotiable: true },
      specs: { powerKva: 500, water: "MIDC line + borewell", roadWidthFt: 60, titleType: "freehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green", "orange"], possession: "ready" },
      distancesKm: { highway: 2.5, airport: 38, rail: 22, port: 140, icd: 9, city: 30 },
      highlights: ["Industrial zone, no conversion needed", "Clear 7/12, single owner", "Compound wall on 3 sides"], verification: v(3, 9),
    }, 60, 3),
    L({
      id: "l2", slug: "40000-sqft-peb-shed-chakan-lease", title: "40,000 sq ft PEB shed with 10 T crane, Chakan",
      summary: "Ready pre-engineered shed with crane gantry, 800 kVA sanctioned, office block and canteen. Immediate possession.",
      assetType: "shed", dealType: "lease", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "pune-chakan", city: "Chakan", district: "Pune", state: "Maharashtra",
      address: "Mahalunge, Chakan MIDC Phase I", lat: 18.73, lng: 73.84, parkId: "p_indrayani", area: { value: 40000, unit: "sqft" }, builtUpSqft: 40000,
      price: { amount: 32, basis: "per_sqft_month", negotiable: true }, lease: { tenureYears: 9, lockInYears: 3, escalationPct: 5, depositMonths: 6 },
      specs: { powerKva: 800, water: "MIDC", roadWidthFt: 40, clearHeightFt: 32, docks: 2, floorLoadTPerSqm: 5, fireNoc: true, titleType: "idc_leasehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green", "orange"], possession: "ready" },
      distancesKm: { highway: 1.2, airport: 35, rail: 20, port: 145, icd: 6, city: 28 },
      highlights: ["10 T EOT crane", "Fire NOC valid", "Office + canteen block"], verification: v(2, 20),
    }, 35, 1),
    L({
      id: "l3", slug: "midc-talegaon-2-acre-allotment", title: "2 acre plot, Talegaon MIDC (transfer of allotment)",
      summary: "Allotted MIDC plot available on transfer. Building plan approved; 99-year lease with 82 years remaining.",
      assetType: "park_plot", dealType: "sale", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "pune-chakan", city: "Talegaon", district: "Pune", state: "Maharashtra",
      address: "Talegaon MIDC, Phase II", lat: 18.72, lng: 73.7, area: { value: 2, unit: "acre" }, price: { amount: 85000000, basis: "total", negotiable: false },
      specs: { powerKva: 300, water: "MIDC", roadWidthFt: 45, titleType: "idc_leasehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green"], possession: "ready" },
      distancesKm: { highway: 4, airport: 42, rail: 6, port: 120, city: 35 }, highlights: ["MIDC transfer fee applies", "Building plan approved"], verification: v(1, 30),
    }, 80, 14),
    L({
      id: "l4", slug: "bhiwandi-grade-a-warehouse-120000-sqft", title: "1.2 lakh sq ft Grade A warehouse, Bhiwandi",
      summary: "FM2-grade floor, 12 m clear height, 14 docks with levellers. Suited to e-commerce and FMCG 3PL operations.",
      assetType: "warehouse", dealType: "lease", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "mumbai-bhiwandi", city: "Bhiwandi", district: "Thane", state: "Maharashtra",
      address: "Vadpe, Mumbai–Nashik highway", lat: 19.33, lng: 73.1, area: { value: 120000, unit: "sqft" }, builtUpSqft: 120000,
      price: { amount: 24, basis: "per_sqft_month", negotiable: true }, lease: { tenureYears: 10, lockInYears: 5, escalationPct: 5, depositMonths: 6 },
      specs: { powerKva: 250, water: "Borewell + tanker", roadWidthFt: 80, clearHeightFt: 39, docks: 14, floorLoadTPerSqm: 5, fireNoc: true, titleType: "freehold", cluStatus: "clu_approved", pollutionAllowed: ["white", "green"], possession: "ready" },
      distancesKm: { highway: 0.8, airport: 32, rail: 12, port: 45, icd: 18, city: 15 }, highlights: ["Sprinklers + hydrant", "Truck yard for 40 trailers"], verification: v(3, 5),
    }, 20, 2),
    L({
      id: "l5", slug: "sipcot-irungattukottai-plug-and-play-shed", title: "Plug-and-play shed, 25,000 sq ft, Vaigai Electronics Park",
      summary: "Clean-room-ready electronics shed with dual feeders and ESD flooring. Fit-out support from the developer.",
      assetType: "shed", dealType: "lease", ownerId: "u_broker2", postedBy: "broker", clusterSlug: "chennai-sriperumbudur", city: "Sriperumbudur", district: "Kanchipuram", state: "Tamil Nadu",
      address: "Vaigai Electronics Park, NH48", lat: 12.957, lng: 79.945, parkId: "p_vaigai", area: { value: 25000, unit: "sqft" }, builtUpSqft: 25000,
      price: { amount: 38, basis: "per_sqft_month", negotiable: false }, lease: { tenureYears: 9, lockInYears: 3, escalationPct: 4.5, depositMonths: 6 },
      specs: { powerKva: 1000, water: "Park supply", roadWidthFt: 60, clearHeightFt: 28, docks: 2, fireNoc: true, titleType: "private_leasehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green"], possession: "3_months" },
      distancesKm: { highway: 0.5, airport: 28, rail: 9, port: 45, icd: 30, city: 40 }, highlights: ["Dual 33 kV feeders", "ESD flooring"], verification: v(2, 15),
    }, 25, 4),
    L({
      id: "l6", slug: "oragadam-3-acre-industrial-land", title: "3 acre industrial land, Oragadam",
      summary: "Corner plot in the Oragadam auto belt on a 100 ft road. Ideal for EV component or tier-1 auto suppliers.",
      assetType: "land", dealType: "sale", ownerId: "u_broker2", postedBy: "broker", clusterSlug: "chennai-sriperumbudur", city: "Oragadam", district: "Kanchipuram", state: "Tamil Nadu",
      address: "Vadakupattu, Oragadam", lat: 12.85, lng: 79.95, area: { value: 3, unit: "acre" }, price: { amount: 45000000, basis: "per_acre", negotiable: true },
      specs: { powerKva: 0, water: "Borewell", roadWidthFt: 100, titleType: "freehold", cluStatus: "clu_approved", pollutionAllowed: ["white", "green", "orange"], possession: "ready" },
      distancesKm: { highway: 6, airport: 35, rail: 18, port: 55, city: 45 }, highlights: ["Corner plot", "DTCP approved layout"], verification: v(2, 25),
    }, 50, 10),
    L({
      id: "l7", slug: "bawal-logistics-warehouse-60000", title: "60,000 sq ft warehouse in Aravalli Logistics Hub, Bawal",
      summary: "Grade A warehouse with 12 m clear height, 8 docks, near the Delhi–Mumbai Expressway interchange.",
      assetType: "warehouse", dealType: "lease", ownerId: "u_admin", postedBy: "developer", clusterSlug: "ncr-manesar-bawal", city: "Bawal", district: "Rewari", state: "Haryana",
      address: "Aravalli Logistics Hub, NH48", lat: 28.085, lng: 76.585, parkId: "p_aravalli", area: { value: 60000, unit: "sqft" }, builtUpSqft: 60000,
      price: { amount: 26, basis: "per_sqft_month", negotiable: true }, lease: { tenureYears: 9, lockInYears: 3, escalationPct: 5, depositMonths: 3 },
      specs: { powerKva: 150, water: "Park supply", roadWidthFt: 80, clearHeightFt: 39, docks: 8, floorLoadTPerSqm: 5, fireNoc: true, titleType: "freehold", cluStatus: "clu_approved", pollutionAllowed: ["white", "green"], possession: "ready" },
      distancesKm: { highway: 4, airport: 70, rail: 8, icd: 12, city: 15 }, highlights: ["Expressway access", "Dock levellers"], verification: v(3, 7),
    }, 15, 2),
    L({
      id: "l8", slug: "manesar-imt-1-acre-plot-sale", title: "1 acre HSIIDC plot, IMT Manesar Sector 8",
      summary: "HSIIDC industrial plot with boundary wall; 66 kV substation within 1 km. Transfer subject to HSIIDC approval.",
      assetType: "park_plot", dealType: "sale", ownerId: "u_owner1", postedBy: "owner", clusterSlug: "ncr-manesar-bawal", city: "Manesar", district: "Gurugram", state: "Haryana",
      address: "IMT Manesar, Sector 8", lat: 28.36, lng: 76.92, area: { value: 1, unit: "acre" }, price: { amount: 210000000, basis: "total", negotiable: true },
      specs: { powerKva: 200, water: "HSIIDC", roadWidthFt: 60, titleType: "idc_leasehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green", "orange"], possession: "ready" },
      distancesKm: { highway: 2, airport: 32, rail: 20, icd: 25, city: 20 }, highlights: ["Direct from owner", "Boundary wall"], verification: v(0),
    }, 6, 6),
    L({
      id: "l9", slug: "sanand-built-to-suit-100000", title: "Built-to-suit facility up to 1 lakh sq ft, Sanand",
      summary: "Developer-built facility to your spec on a 5-acre parcel inside Narmada Logistics Park. Handover in 9–12 months.",
      assetType: "built_to_suit", dealType: "lease", ownerId: "u_dev1", postedBy: "developer", clusterSlug: "ahmedabad-sanand", city: "Sanand", district: "Ahmedabad", state: "Gujarat",
      address: "Narmada Logistics Park, Sanand", lat: 22.982, lng: 72.405, parkId: "p_narmada", area: { value: 100000, unit: "sqft" },
      price: { amount: 28, basis: "per_sqft_month", negotiable: true }, lease: { tenureYears: 15, lockInYears: 5, escalationPct: 5, depositMonths: 6 },
      specs: { powerKva: 2000, water: "GIDC + recycling", roadWidthFt: 100, clearHeightFt: 40, docks: 10, fireNoc: false, titleType: "freehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green", "orange"], possession: "under_construction" },
      distancesKm: { highway: 3, airport: 30, rail: 10, port: 220, icd: 15, city: 25 }, highlights: ["Designed to your spec", "Gas pipeline at gate"], verification: v(2, 18),
    }, 45, 7),
    L({
      id: "l10", slug: "sanand-gidc-1-5-acre-land", title: "1.5 acre land beside Sanand GIDC",
      summary: "NA-converted plot 800 m from Sanand GIDC estate gate, suitable for engineering and packaging units.",
      assetType: "land", dealType: "sale", ownerId: "u_dev1", postedBy: "developer", clusterSlug: "ahmedabad-sanand", city: "Sanand", district: "Ahmedabad", state: "Gujarat",
      address: "Bol village, Sanand", lat: 22.95, lng: 72.37, area: { value: 3.75, unit: "bigha" }, price: { amount: 6500000, basis: "per_acre", negotiable: true },
      specs: { powerKva: 100, water: "Borewell", roadWidthFt: 40, titleType: "freehold", cluStatus: "clu_approved", pollutionAllowed: ["white", "green"], possession: "ready" },
      distancesKm: { highway: 4, airport: 35, rail: 12, port: 230, city: 28 }, highlights: ["NA order in hand", "Priced per acre"], verification: v(1, 40),
    }, 90, 30),
    L({
      id: "l11", slug: "ranjangaon-10-acre-agri-land-clu-pending", title: "10 acre land near Ranjangaon MIDC (CLU applied)",
      summary: "Large contiguous parcel 3 km from Ranjangaon MIDC. Conversion application filed; ideal for a patient buyer at a lower price.",
      assetType: "land", dealType: "sale", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "pune-chakan", city: "Ranjangaon", district: "Pune", state: "Maharashtra",
      address: "Karegaon, Shirur taluka", lat: 18.77, lng: 74.25, area: { value: 10, unit: "acre" }, price: { amount: 9500000, basis: "per_acre", negotiable: true },
      specs: { powerKva: 0, water: "Canal + borewell", roadWidthFt: 30, titleType: "agricultural", cluStatus: "clu_applied", pollutionAllowed: ["white", "green"], possession: "ready" },
      distancesKm: { highway: 3, airport: 55, rail: 30, port: 180, city: 50 }, highlights: ["CLU applied — risk flagged", "Contiguous 10 acres"], verification: v(1, 22),
    }, 70, 20),
    L({
      id: "l12", slug: "chakan-20000-sqft-shed-sale", title: "20,000 sq ft RCC factory building for sale, Chakan",
      summary: "RCC + PEB factory on a 1-acre plot with 400 kVA, ETP and a two-floor office. Previously used for sheet-metal fabrication.",
      assetType: "shed", dealType: "sale", ownerId: "u_broker1", postedBy: "broker", clusterSlug: "pune-chakan", city: "Chakan", district: "Pune", state: "Maharashtra",
      address: "Kuruli, Chakan", lat: 18.77, lng: 73.87, area: { value: 1, unit: "acre" }, builtUpSqft: 20000, price: { amount: 145000000, basis: "total", negotiable: true },
      specs: { powerKva: 400, water: "MIDC", roadWidthFt: 40, clearHeightFt: 24, docks: 1, fireNoc: true, titleType: "freehold", cluStatus: "industrial_zone", pollutionAllowed: ["white", "green", "orange"], possession: "ready" },
      distancesKm: { highway: 1.8, airport: 36, rail: 21, port: 142, icd: 7, city: 29 }, highlights: ["ETP installed", "Running-condition utilities"], verification: v(2, 11),
    }, 28, 5),
  ];

  // Demo engagement so social proof can be shown. Deterministic per listing.
  const signals: Signal[] = [];
  const interestByListing: Record<string, number> = { l1: 14, l2: 22, l4: 31, l5: 9, l7: 17, l9: 6, l12: 11, l6: 4, l3: 3 };
  for (const [listingId, n] of Object.entries(interestByListing)) {
    for (let i = 0; i < n; i++) {
      signals.push({ listingId, kind: "interest", visitorId: `seed-${listingId}-${i}`, at: ago((i * 37) % 21), refHandle: i % 3 === 0 ? "sahyadri-realty" : undefined });
    }
    for (let i = 0; i < n * 9; i++) {
      signals.push({ listingId, kind: "view", visitorId: `seedv-${listingId}-${i}`, at: ago((i * 13) % 14) });
    }
  }

  const leads: Lead[] = [
    { id: "ld1", kind: "site_visit", listingId: "l2", ownerId: "u_broker1", refHandle: "sahyadri-realty", name: "Demo Buyer A", phone: "+910000000101", company: "Demo Auto Parts", message: "Can we see the crane in operation this Saturday?", channel: "whatsapp", sourcePath: "/b/sahyadri-realty", status: "new", createdAt: ago(1) },
    { id: "ld2", kind: "enquiry", listingId: "l4", ownerId: "u_broker1", name: "Demo 3PL B", phone: "+910000000102", message: "Need 80k sq ft from April. Is a part-lease possible?", channel: "call", sourcePath: "/listings/bhiwandi-grade-a-warehouse-120000-sqft", status: "contacted", createdAt: ago(2) },
    { id: "ld3", kind: "site_visit", listingId: "l4", ownerId: "u_broker1", name: "Demo Retailer C", phone: "+910000000103", channel: "whatsapp", sourcePath: "/listings/bhiwandi-grade-a-warehouse-120000-sqft", status: "new", createdAt: ago(3) },
    { id: "ld4", kind: "requirement", name: "Demo EV Maker D", phone: "+910000000104", company: "Demo EV Pvt Ltd", channel: "whatsapp", sourcePath: "/requirement", status: "new", createdAt: ago(0),
      requirement: { assetType: "shed", dealType: "lease", cluster: "chennai-sriperumbudur", minSqft: 30000, maxSqft: 50000, powerKva: 750, budget: "₹35–40/sq ft/mo", timeline: "Within 3 months" } },
  ];

  return { users, parks, listings, leads, signals };
}
