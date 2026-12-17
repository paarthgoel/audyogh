export type AssetType = "land" | "shed" | "warehouse" | "park_plot" | "built_to_suit";
export type DealType = "sale" | "lease" | "allotment";
export type PostedBy = "owner" | "developer" | "broker" | "idc";
export type PriceBasis = "total" | "per_sqft" | "per_acre" | "per_sqft_month";
export type AreaUnit = "sqft" | "sqm" | "sqyd" | "acre" | "hectare" | "bigha" | "guntha";
export type ListingStatus = "draft" | "pending" | "published" | "rejected" | "closed";
export type Pollution = "white" | "green" | "orange" | "red";
export type TitleType = "freehold" | "idc_leasehold" | "private_leasehold" | "agricultural";
export type CluStatus = "industrial_zone" | "clu_approved" | "clu_applied" | "not_converted";
export type Role = "occupier" | "lister" | "admin";
export type ListerType = "owner" | "developer" | "broker";
export type VerificationLevel = 0 | 1 | 2 | 3;

export interface Verification {
  level: VerificationLevel;
  checks: { key: string; label: string; passed: boolean; at?: string }[];
  verifiedAt?: string;
}

export interface LeaseTerms {
  tenureYears?: number;
  lockInYears?: number;
  escalationPct?: number;
  depositMonths?: number;
}

export interface Listing {
  id: string;
  slug: string;
  title: string;
  summary: string;
  assetType: AssetType;
  dealType: DealType;
  status: ListingStatus;
  ownerId: string;
  postedBy: PostedBy;
  /** One of CLUSTERS, or "" when the property is outside the launch clusters. */
  clusterSlug: string;
  city: string;
  district: string;
  state: string;
  address: string;
  lat: number;
  lng: number;
  parkId?: string;
  area: { value: number; unit: AreaUnit };
  builtUpSqft?: number;
  price: { amount: number; basis: PriceBasis; negotiable: boolean };
  lease?: LeaseTerms;
  specs: {
    powerKva?: number;
    water?: string;
    roadWidthFt?: number;
    clearHeightFt?: number;
    docks?: number;
    floorLoadTPerSqm?: number;
    fireNoc?: boolean;
    titleType?: TitleType;
    cluStatus?: CluStatus;
    pollutionAllowed?: Pollution[];
    possession?: "ready" | "under_construction" | "3_months";
  };
  distancesKm: Partial<Record<DistanceKey, number>>;
  highlights: string[];
  verification: Verification;
  createdAt: string;
  refreshedAt: string;
  rejectionReason?: string;

  // Richer fields, filled for migrated v1 projects and available to listers later.
  /** Long description as plain text with blank-line paragraphs and "• " bullets. Never rendered as HTML. */
  description?: string;
  /** Public Vercel Blob URLs, first is the cover. */
  photos?: string[];
  developer?: string;
  category?: string;
  rera?: string;
  plotSizes?: string[];
  /** Names behind distancesKm, e.g. { highway: "NH-48", airport: "Pune Airport" }. */
  distanceLabels?: Partial<Record<DistanceKey, string>>;
  faqs?: { q: string; a: string }[];
  /** Coordinates are a city- or state-level estimate, not the site. */
  approxLocation?: boolean;
  source?: ImportSource;
}

export type DistanceKey = "highway" | "airport" | "rail" | "port" | "icd" | "city";

export interface ImportSource {
  system: "legacy";
  id: number;
}

export interface Park {
  id: string;
  slug: string;
  name: string;
  developer: string;
  ownership: "government" | "private" | "ppp" | "jv";
  clusterSlug: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  totalAcres: number;
  parkTypes: string[];
  pollutionAllowed: Pollution[];
  amenities: string[];
  incentives: string[];
  description: string;
  photos?: string[];
  approxLocation?: boolean;
  source?: ImportSource;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  listerType?: ListerType;
  company?: string;
  handle?: string;
  bio?: string;
  rera?: string;
  clusters?: string[];
  kycVerified: boolean;
  since: string;
}

export type LeadKind = "enquiry" | "site_visit" | "requirement" | "interest" | "contact";
export type LeadStatus = "new" | "contacted" | "qualified" | "closed" | "spam";

export interface Lead {
  id: string;
  kind: LeadKind;
  listingId?: string;
  ownerId?: string;
  refHandle?: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  message?: string;
  requirement?: {
    assetType?: AssetType;
    dealType?: DealType;
    cluster?: string;
    minSqft?: number;
    maxSqft?: number;
    budget?: string;
    powerKva?: number;
    timeline?: string;
  };
  channel: "whatsapp" | "call" | "email";
  sourcePath: string;
  status: LeadStatus;
  createdAt: string;
  /** Browser that sent the enquiry (cookie aud_vid): opens the conversation without a link. */
  buyerVid?: string;
  /** SHA-256 of the private conversation link's token. The token itself is never stored. */
  tokenHash?: string;
  /**
   * Masked contact. Phone numbers are exchanged only when both sides opt in:
   * the buyer when sending (or later), the lister by accepting.
   * Leads without `share` predate masked contact and stay masked until the lister accepts.
   */
  share?: { buyer: boolean; lister: boolean; listerAt?: string; declinedAt?: string };
  messages?: LeadMessage[];
}

export interface LeadMessage {
  from: "buyer" | "lister";
  body: string;
  at: string;
}

/** Engagement events used for social proof. visitorId dedupes per browser. */
export interface Signal {
  listingId: string;
  kind: "interest" | "view";
  visitorId: string;
  refHandle?: string;
  at: string;
}
