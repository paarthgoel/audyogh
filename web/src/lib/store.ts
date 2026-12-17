import "server-only";
import { connection } from "next/server";
import { SOCIAL_PROOF_MIN } from "./constants";
import { memoryRepo } from "./repo/memory";
import { mongoRepo } from "./repo/mongo";
import type { Proof, Repo } from "./repo/types";
import type { Lead, LeadMessage, Listing, User } from "./types";

/**
 * Data access façade. MongoDB when MONGODB_URI is set (Vercel's Atlas integration sets it),
 * otherwise the in-memory demo store. Every call opts the caller into request-time
 * rendering so pages always show live data.
 */
async function repo(): Promise<Repo> {
  await connection();
  return process.env.MONGODB_URI ? mongoRepo : memoryRepo;
}

/** Demo mode (AUDYOGH_DEMO=on) adds fictional data, the banner and demo logins. Off by default. */
export { isDemoMode as isDemo } from "./mode";

export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

// Listings
export const getPublishedListings = async () => (await repo()).listings.published();
export const getListingBySlug = async (slug: string) => (await repo()).listings.bySlug(slug);
export const getListingById = async (id: string) => (await repo()).listings.byId(id);
export const getListingsByOwner = async (ownerId: string) => (await repo()).listings.byOwner(ownerId);
export const getListingsByStatus = async (status: Listing["status"]) => (await repo()).listings.byStatus(status);
export const insertListing = async (l: Listing) => (await repo()).listings.insert(l);
export const updateListing = async (id: string, patch: Partial<Listing>) => (await repo()).listings.update(id, patch);
export const slugTaken = async (slug: string) => (await repo()).listings.slugTaken(slug);

// Parks
export const getParks = async () => (await repo()).parks.all();
export const getParkBySlug = async (slug: string) => (await repo()).parks.bySlug(slug);
export const getParkById = async (id: string) => (await repo()).parks.byId(id);

// Users
export const getUserById = async (id: string) => (await repo()).users.byId(id);
export const getUserByEmail = async (email: string) => (await repo()).users.byEmail(email);
export const getUserByHandle = async (handle: string) => (await repo()).users.byHandle(handle);
export const getBrokers = async () => (await repo()).users.brokers();
export const insertUser = async (u: User) => (await repo()).users.insert(u);
export const handleTaken = async (handle: string) => (await repo()).users.handleTaken(handle);

/** Public fields only — never send passwordHash/email to the client (v1 leaked hashes). */
export type PublicUser = Pick<User, "id" | "name" | "company" | "handle" | "bio" | "rera" | "clusters" | "kycVerified" | "since" | "listerType">;
export function toPublicUser(u: User): PublicUser {
  const { id, name, company, handle, bio, rera, clusters, kycVerified, since, listerType } = u;
  return { id, name, company, handle, bio, rera, clusters, kycVerified, since, listerType };
}

// Leads
export const insertLead = async (l: Lead) => (await repo()).leads.insert(l);
export const getLeads = async (filter: { ownerId?: string } = {}) => (await repo()).leads.list(filter);
export const getLeadById = async (id: string) => (await repo()).leads.byId(id);
export const updateLeadStatus = async (id: string, status: Lead["status"]) => (await repo()).leads.setStatus(id, status);
export const getLeadsByBuyer = async (buyerVid: string) => (await repo()).leads.byBuyer(buyerVid);
export const updateLead = async (id: string, patch: Partial<Pick<Lead, "share" | "status">>) => (await repo()).leads.update(id, patch);
export const addLeadMessage = async (id: string, message: LeadMessage) => (await repo()).leads.addMessage(id, message);

// Signals / social proof
export const hasInterest = async (listingId: string, visitorId: string) => (await repo()).signals.hasInterest(listingId, visitorId);
export const toggleInterest = async (listingId: string, visitorId: string, refHandle?: string) => (await repo()).signals.toggleInterest(listingId, visitorId, refHandle);
export const recordView = async (listingId: string, visitorId: string, refHandle?: string) => (await repo()).signals.recordView(listingId, visitorId, refHandle);
export const getProof = async (listingIds: string[]) => (await repo()).signals.proof(listingIds);

export type { Proof };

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
