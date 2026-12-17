import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { currentUser, visitorId } from "./auth";
import type { Lead } from "./types";

/**
 * Masked contact: an enquiry opens a private conversation between buyer and lister.
 * Neither side sees the other's phone number until both have opted in.
 * Audyogh admins see everything: they run the desk that answers migrated listings.
 */

export type Party = "buyer" | "lister" | "admin";

/** A random token for the buyer's private conversation link. Only its hash is stored. */
export function newThreadToken() {
  const token = randomBytes(24).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function tokenMatches(token: string | undefined, hash: string | undefined) {
  if (!token || !hash || token.length > 64) return false;
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Who is looking at this lead, or null if they may not see it at all. */
export async function partyFor(
  lead: Lead,
  token?: string,
): Promise<Party | null> {
  const user = await currentUser();
  if (user?.role === "admin") return "admin";
  if (user && lead.ownerId && lead.ownerId === user.id) return "lister";
  const vid = await visitorId();
  if (vid && lead.buyerVid && vid === lead.buyerVid) return "buyer";
  if (tokenMatches(token, lead.tokenHash)) return "buyer";
  return null;
}

export const isDeclined = (lead: Lead) => Boolean(lead.share?.declinedAt);

/** Both sides opted in and the lister hasn't declined. */
export const numbersShared = (lead: Lead) =>
  Boolean(lead.share?.buyer && lead.share?.lister && !lead.share.declinedAt);

/** Leads about a listing are masked. Requirement leads go only to the Audyogh desk. */
export const isMasked = (lead: Lead) => Boolean(lead.listingId);

/** "+91 ••••• •••78": enough to tell two leads apart, not enough to call. */
export function maskPhone(phone: string) {
  return `+91 ••••• •••${phone.replace(/\D/g, "").slice(-2)}`;
}

/** The buyer's number as this viewer may see it. */
export function buyerPhoneFor(lead: Lead, party: Party) {
  if (party === "admin" || !isMasked(lead) || numbersShared(lead))
    return { phone: lead.phone, masked: false };
  return { phone: maskPhone(lead.phone), masked: true };
}

export function contactState(
  lead: Lead,
): "declined" | "shared" | "waiting_lister" | "waiting_buyer" {
  if (isDeclined(lead)) return "declined";
  if (numbersShared(lead)) return "shared";
  if (!lead.share?.lister) return "waiting_lister";
  return "waiting_buyer";
}

export const MAX_MESSAGES = 200;
