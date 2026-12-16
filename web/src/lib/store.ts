import "server-only";
import { connection } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { buildSeed } from "./seed";
import { SOCIAL_PROOF_MIN } from "./constants";
import type { Lead, Listing, Park, Signal, User } from "./types";

/**
 * Prototype data store: in-memory, seeded with demo data, persisted to a JSON
 * file so local restarts keep your changes. On Vercel the file lives in /tmp,
 * which is per-instance and temporary — fine for a demo, not for production.
 * Swap this module for a MongoDB implementation with the same exports (PRD §11).
 */
interface Data {
  users: User[];
  parks: Park[];
  listings: Listing[];
  leads: Lead[];
  signals: Signal[];
}

const FILE = process.env.VERCEL ? "/tmp/audyogh-store.json" : path.join(process.cwd(), ".data", "store.json");
const g = globalThis as unknown as { __audyogh?: Data };

function load(): Data {
  if (g.__audyogh) return g.__audyogh;
  try {
    g.__audyogh = JSON.parse(fs.readFileSync(FILE, "utf8")) as Data;
  } catch {
    g.__audyogh = buildSeed();
    persist();
  }
  return g.__audyogh!;
}

function persist() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(g.__audyogh));
  } catch {
    // Read-only filesystem: keep in memory only.
  }
}

/** Every read opts the caller into request-time rendering, so pages always show live data. */
async function db(): Promise<Data> {
  await connection();
  return load();
}

export const isDemo = () => !process.env.MONGODB_URI;

export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

// ---------- Listings ----------

export async function getPublishedListings(): Promise<Listing[]> {
  const d = await db();
  return d.listings.filter((l) => l.status === "published");
}

export async function getListingBySlug(slug: string): Promise<Listing | undefined> {
  return (await db()).listings.find((l) => l.slug === slug);
}

export async function getListingById(id: string): Promise<Listing | undefined> {
  return (await db()).listings.find((l) => l.id === id);
}

export async function getListingsByOwner(ownerId: string): Promise<Listing[]> {
  return (await db()).listings.filter((l) => l.ownerId === ownerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getListingsByStatus(status: Listing["status"]): Promise<Listing[]> {
  return (await db()).listings.filter((l) => l.status === status).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function insertListing(l: Listing) {
  const d = await db();
  d.listings.push(l);
  persist();
}

export async function updateListing(id: string, patch: Partial<Listing>): Promise<Listing | undefined> {
  const d = await db();
  const l = d.listings.find((x) => x.id === id);
  if (!l) return undefined;
  Object.assign(l, patch);
  persist();
  return l;
}

export async function slugTaken(slug: string) {
  return (await db()).listings.some((l) => l.slug === slug);
}

// ---------- Parks ----------

export async function getParks(): Promise<Park[]> {
  return (await db()).parks;
}
export async function getParkBySlug(slug: string) {
  return (await db()).parks.find((p) => p.slug === slug);
}
export async function getParkById(id: string) {
  return (await db()).parks.find((p) => p.id === id);
}

// ---------- Users ----------

export async function getUserById(id: string) {
  return (await db()).users.find((u) => u.id === id);
}
export async function getUserByEmail(email: string) {
  return (await db()).users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
export async function getUserByHandle(handle: string) {
  return (await db()).users.find((u) => u.handle === handle);
}
export async function getBrokers() {
  return (await db()).users.filter((u) => u.role === "lister" && u.handle);
}
export async function insertUser(u: User) {
  const d = await db();
  d.users.push(u);
  persist();
}
export async function handleTaken(handle: string) {
  return (await db()).users.some((u) => u.handle === handle);
}

/** Public fields only — never send passwordHash/email to the client (v1 leaked hashes). */
export type PublicUser = Pick<User, "id" | "name" | "company" | "handle" | "bio" | "rera" | "clusters" | "kycVerified" | "since" | "listerType">;
export function toPublicUser(u: User): PublicUser {
  const { id, name, company, handle, bio, rera, clusters, kycVerified, since, listerType } = u;
  return { id, name, company, handle, bio, rera, clusters, kycVerified, since, listerType };
}

// ---------- Leads ----------

export async function insertLead(l: Lead) {
  const d = await db();
  d.leads.push(l);
  persist();
}
export async function getLeads(filter: { ownerId?: string } = {}) {
  const d = await db();
  return d.leads
    .filter((l) => (filter.ownerId ? l.ownerId === filter.ownerId : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function updateLeadStatus(id: string, status: Lead["status"]) {
  const d = await db();
  const l = d.leads.find((x) => x.id === id);
  if (l) {
    l.status = status;
    persist();
  }
}

// ---------- Signals / social proof ----------

export async function hasInterest(listingId: string, visitorId: string) {
  return (await db()).signals.some((s) => s.listingId === listingId && s.kind === "interest" && s.visitorId === visitorId);
}

export async function toggleInterest(listingId: string, visitorId: string, refHandle?: string): Promise<boolean> {
  const d = await db();
  const i = d.signals.findIndex((s) => s.listingId === listingId && s.kind === "interest" && s.visitorId === visitorId);
  if (i >= 0) {
    d.signals.splice(i, 1);
    persist();
    return false;
  }
  d.signals.push({ listingId, kind: "interest", visitorId, refHandle, at: new Date().toISOString() });
  persist();
  return true;
}

export async function recordView(listingId: string, visitorId: string, refHandle?: string) {
  const d = await db();
  const today = new Date().toISOString().slice(0, 10);
  const dup = d.signals.some((s) => s.listingId === listingId && s.kind === "view" && s.visitorId === visitorId && s.at.startsWith(today));
  if (dup) return;
  d.signals.push({ listingId, kind: "view", visitorId, refHandle, at: new Date().toISOString() });
  persist();
}

export interface Proof {
  interested: number;
  interestedWeek: number;
  enquiriesWeek: number;
  siteVisitsWeek: number;
  viewsWeek: number;
}

export async function getProof(listingIds: string[]): Promise<Record<string, Proof>> {
  const d = await db();
  const weekAgo = Date.now() - 7 * 86_400_000;
  const out: Record<string, Proof> = {};
  for (const id of listingIds) out[id] = { interested: 0, interestedWeek: 0, enquiriesWeek: 0, siteVisitsWeek: 0, viewsWeek: 0 };
  for (const s of d.signals) {
    const p = out[s.listingId];
    if (!p) continue;
    const recent = new Date(s.at).getTime() >= weekAgo;
    if (s.kind === "interest") {
      p.interested++;
      if (recent) p.interestedWeek++;
    } else if (recent) p.viewsWeek++;
  }
  for (const l of d.leads) {
    const p = l.listingId ? out[l.listingId] : undefined;
    if (!p || new Date(l.createdAt).getTime() < weekAgo) continue;
    if (l.kind === "site_visit") p.siteVisitsWeek++;
    else if (l.kind === "enquiry") p.enquiriesWeek++;
  }
  return out;
}

/** Proof lines worth showing publicly (thresholded so nothing reads "0 interested"). */
export function proofLines(p: Proof | undefined): string[] {
  if (!p) return [];
  const lines: string[] = [];
  if (p.interested >= SOCIAL_PROOF_MIN) lines.push(`${p.interested} businesses interested`);
  if (p.siteVisitsWeek >= 1) lines.push(`${p.siteVisitsWeek} site visit${p.siteVisitsWeek > 1 ? "s" : ""} requested this week`);
  else if (p.enquiriesWeek >= 2) lines.push(`${p.enquiriesWeek} enquiries this week`);
  if (lines.length < 2 && p.viewsWeek >= 20) lines.push(`${p.viewsWeek} views this week`);
  return lines;
}
