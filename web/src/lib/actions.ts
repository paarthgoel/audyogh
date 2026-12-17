"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, currentUser, destroySession, visitorId } from "./auth";
import { isDeclined, isMasked, MAX_MESSAGES, newThreadToken, partyFor } from "./contact";
import { ASSET_TYPES, CLU_STATUS, CLUSTERS, DEAL_TYPES, TITLE_TYPES, AREA_UNITS, clusterBySlug } from "./constants";
import { slugify } from "./format";
import {
  getListingById, getUserByEmail, handleTaken, insertLead, insertListing, insertUser, newId, recordView,
  slugTaken, toggleInterest, updateLeadStatus, updateListing, getLeadById, getProof, addLeadMessage, updateLead,
} from "./store";
import type { AssetType, DealType, Lead, Listing, Pollution } from "./types";

export interface FormState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  /** Echoed back on failure so uncontrolled inputs keep what the user typed. */
  values?: Record<string, string>;
  /** On success, where to go next (e.g. the private conversation link). */
  href?: string;
}

// ---------- shared ----------

/** Indian mobile → E.164. Accepts 10 digits starting 6–9, optionally prefixed with 0, 91 or +91. */
const phone = z
  .string()
  .transform((s) => s.replace(/[\s()-]/g, ""))
  .refine((s) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(s), "Enter a valid 10-digit Indian mobile number")
  .transform((s) => `+91${s.slice(-10)}`);

const text = (max: number) => z.string().trim().max(max);
const optText = (max: number) => text(max).optional().transform((s) => s || undefined);
const toNum = (v: unknown) => (v === "" || v == null ? undefined : Number(String(v).replace(/[,\s₹]/g, "")));
const optNum = z.preprocess(toNum, z.number({ message: "Enter a number" }).nonnegative().finite().optional());
const reqNum = (msg: string) => z.preprocess(toNum, z.number({ message: msg }).positive(msg).finite());
const safeRef = z.string().regex(/^[a-z0-9-]{2,40}$/).optional().catch(undefined);

function fail(err: z.ZodError, form?: FormData): FormState {
  const values: Record<string, string> = {};
  form?.forEach((v, k) => {
    if (typeof v === "string" && k !== "password") values[k] = v;
  });
  return { ok: false, message: "Please fix the highlighted fields.", errors: z.flattenError(err).fieldErrors as Record<string, string[]>, values };
}

// Simple per-instance rate limit for lead endpoints. Replace with Redis/Upstash in beta.
const hits = new Map<string, number[]>();
function rateLimited(key: string, max = 8, windowMs = 60 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

// ---------- enquiries & requirements ----------

const enquirySchema = z.object({
  listingId: z.string().min(1),
  kind: z.enum(["enquiry", "site_visit"]),
  refHandle: safeRef,
  name: text(80).min(2, "Enter your name"),
  phone,
  company: optText(120),
  message: optText(1000),
  channel: z.enum(["whatsapp", "call", "email"]).catch("whatsapp"),
  consent: z.literal("on", { message: "Please agree to be contacted about this property" }),
  shareNumber: z.literal("on").optional().catch(undefined),
  sourcePath: text(200).catch("/"),
});

export async function submitEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error, form);
  const d = parsed.data;
  const vid = (await visitorId(true))!;
  if (rateLimited(`lead:${vid}`)) return { ok: false, message: "Too many requests. Please try again in a while." };

  const listing = await getListingById(d.listingId);
  if (!listing || listing.status !== "published") return { ok: false, message: "This property is no longer available." };

  // The lead is stored before we report success — v1's "Get in touch" form silently dropped leads.
  // Masked contact: the lister sees the buyer's number only once both sides opt in.
  const id = newId("ld");
  const { token, tokenHash } = newThreadToken();
  await insertLead({
    id, kind: d.kind, listingId: listing.id, ownerId: listing.ownerId, refHandle: d.refHandle,
    name: d.name, phone: d.phone, company: d.company, message: d.message, channel: d.channel,
    sourcePath: d.sourcePath, status: "new", createdAt: new Date().toISOString(),
    buyerVid: vid, tokenHash, share: { buyer: d.shareNumber === "on", lister: false }, messages: [],
  });
  // TODO(beta): notify lister + ops on WhatsApp Business API, and the buyer when the lister replies.
  revalidatePath(`/listings/${listing.slug}`);
  return {
    ok: true,
    message: d.kind === "site_visit" ? "Site visit requested." : "Enquiry sent.",
    href: `/enquiries/${id}?t=${token}`,
  };
}

// ---------- masked contact: conversation and mutual opt-in ----------

const threadSchema = z.object({
  leadId: z.string().regex(/^ld[A-Za-z0-9_-]{1,40}$/),
  t: z.string().max(64).optional().catch(undefined),
});

/** Loads the lead and who is acting on it. Anyone who isn't a party gets nothing. */
async function threadParty(form: FormData) {
  const parsed = threadSchema.safeParse({ leadId: form.get("leadId"), t: form.get("t") || undefined });
  if (!parsed.success) return null;
  const lead = await getLeadById(parsed.data.leadId);
  if (!lead || !isMasked(lead)) return null;
  const party = await partyFor(lead, parsed.data.t);
  return party ? { lead, party } : null;
}

const threadPaths = (id: string) => {
  revalidatePath(`/enquiries/${id}`);
  revalidatePath("/enquiries");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
};

export async function sendLeadMessageAction(form: FormData) {
  const ctx = await threadParty(form);
  if (!ctx || isDeclined(ctx.lead)) return;
  const body = text(1000).safeParse(form.get("body"));
  if (!body.success || !body.data) return;
  if ((ctx.lead.messages?.length ?? 0) >= MAX_MESSAGES) return;
  if (rateLimited(`msg:${ctx.lead.id}:${ctx.party}`, 30)) return;
  await addLeadMessage(ctx.lead.id, { from: ctx.party === "buyer" ? "buyer" : "lister", body: body.data, at: new Date().toISOString() });
  if (ctx.party !== "buyer" && ctx.lead.status === "new") await updateLeadStatus(ctx.lead.id, "contacted");
  threadPaths(ctx.lead.id);
}

export async function leadShareAction(form: FormData) {
  const ctx = await threadParty(form);
  if (!ctx) return;
  const op = z.enum(["accept", "decline", "share", "unshare"]).safeParse(form.get("op"));
  if (!op.success) return;
  const { lead, party } = ctx;
  const share = { buyer: false, lister: false, ...lead.share };
  const now = new Date().toISOString();
  if (op.data === "accept" || op.data === "decline") {
    // Only the lister (or the Audyogh desk) decides for the lister side.
    if (party === "buyer" || isDeclined(lead)) return;
    if (op.data === "accept") {
      await updateLead(lead.id, { share: { ...share, lister: true, listerAt: now }, status: lead.status === "new" ? "contacted" : lead.status });
    } else {
      await updateLead(lead.id, { share: { ...share, lister: false, declinedAt: now }, status: "closed" });
    }
  } else {
    if (party !== "buyer") return;
    await updateLead(lead.id, { share: { ...share, buyer: op.data === "share" } });
  }
  threadPaths(lead.id);
}

const requirementSchema = z.object({
  name: text(80).min(2, "Enter your name"),
  phone,
  company: optText(120),
  assetType: z.enum(Object.keys(ASSET_TYPES) as [AssetType, ...AssetType[]]).optional().catch(undefined),
  dealType: z.enum(Object.keys(DEAL_TYPES) as [DealType, ...DealType[]]).optional().catch(undefined),
  cluster: z.enum(CLUSTERS.map((c) => c.slug) as [string, ...string[]]).optional().catch(undefined),
  minSqft: optNum,
  maxSqft: optNum,
  powerKva: optNum,
  budget: optText(80),
  timeline: optText(60),
  message: optText(1000),
  consent: z.literal("on", { message: "Please agree to be contacted" }),
});

export async function submitRequirement(_: FormState, form: FormData): Promise<FormState> {
  const parsed = requirementSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error, form);
  const vid = (await visitorId(true))!;
  if (rateLimited(`lead:${vid}`)) return { ok: false, message: "Too many requests. Please try again in a while." };
  const { name, phone, company, message, ...requirement } = parsed.data;
  await insertLead({
    id: newId("ld"), kind: "requirement", name, phone, company, message, requirement,
    channel: "whatsapp", sourcePath: "/requirement", status: "new", createdAt: new Date().toISOString(),
  });
  return { ok: true, message: "Got it. Our team will WhatsApp you matching options within 48 hours." };
}

// ---------- interest & views (social proof) ----------

export async function toggleInterestAction(listingId: string, refHandle?: string): Promise<{ interested: boolean; count: number }> {
  const vid = (await visitorId(true))!;
  const listing = await getListingById(listingId);
  if (!listing || listing.status !== "published") return { interested: false, count: 0 };
  const user = await currentUser();
  // Listers can't inflate their own listings.
  if (user?.id === listing.ownerId) {
    const proof = await getProof([listingId]);
    return { interested: false, count: proof[listingId].interested };
  }
  if (rateLimited(`interest:${vid}`, 60)) {
    const proof = await getProof([listingId]);
    return { interested: false, count: proof[listingId].interested };
  }
  const interested = await toggleInterest(listingId, vid, safeRef.parse(refHandle));
  const proof = await getProof([listingId]);
  return { interested, count: proof[listingId].interested };
}

export async function recordViewAction(listingId: string, refHandle?: string) {
  const vid = (await visitorId(true))!;
  const listing = await getListingById(listingId);
  const user = await currentUser();
  if (!listing || user?.id === listing.ownerId) return;
  await recordView(listingId, vid, safeRef.parse(refHandle));
}

// ---------- auth ----------

const loginSchema = z.object({ email: z.email("Enter a valid email"), password: z.string().min(1, "Enter your password"), next: z.string().optional() });

/** Only allow same-site relative redirects. */
const safeNext = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error, form);
  const user = await getUserByEmail(parsed.data.email);
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  // Same message either way: no user enumeration.
  if (!ok) return { ok: false, message: "Email or password is incorrect." };
  await createSession(user);
  redirect(user.role === "admin" && !parsed.data.next ? "/admin" : safeNext(parsed.data.next));
}

const signupSchema = z.object({
  name: text(80).min(2, "Enter your name"),
  email: z.email("Enter a valid email"),
  phone,
  password: z.string().min(8, "Use at least 8 characters").max(72),
  accountType: z.enum(["occupier", "owner", "developer", "broker"]),
  company: optText(120),
  rera: optText(40),
  next: z.string().optional(),
});

export async function signupAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error, form);
  const d = parsed.data;
  if (await getUserByEmail(d.email)) return { ok: false, errors: { email: ["An account with this email already exists. Log in instead."] } };

  const isLister = d.accountType !== "occupier";
  let handle: string | undefined;
  if (d.accountType === "broker" || d.accountType === "developer") {
    const base = slugify(d.company || d.name).slice(0, 30) || "lister";
    handle = base;
    for (let i = 2; await handleTaken(handle); i++) handle = `${base}-${i}`;
  }
  const user = {
    id: newId("u"), name: d.name, email: d.email.toLowerCase(), phone: d.phone,
    passwordHash: await bcrypt.hash(d.password, 10),
    role: isLister ? ("lister" as const) : ("occupier" as const), // admin is never self-assignable
    listerType: isLister ? (d.accountType as "owner" | "developer" | "broker") : undefined,
    company: d.company, rera: d.rera, handle, kycVerified: false, since: new Date().toISOString(),
  };
  await insertUser(user);
  await createSession(user);
  redirect(safeNext(d.next ?? (isLister ? "/dashboard" : "/")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

// ---------- listings (lister) ----------

const listingSchema = z
  .object({
    title: text(110).min(10, "Use at least 10 characters"),
    summary: text(600).min(30, "Describe the property in at least 30 characters"),
    assetType: z.enum(Object.keys(ASSET_TYPES) as [AssetType, ...AssetType[]]),
    dealType: z.enum(Object.keys(DEAL_TYPES) as [DealType, ...DealType[]]),
    clusterSlug: z.enum(CLUSTERS.map((c) => c.slug) as [string, ...string[]], { message: "Choose a cluster" }),
    city: text(60).min(2, "Enter the town or city"),
    district: text(60).min(2, "Enter the district"),
    address: text(200).min(3, "Enter the locality or village"),
    areaValue: reqNum("Enter the area"),
    areaUnit: z.enum(Object.keys(AREA_UNITS) as [keyof typeof AREA_UNITS, ...(keyof typeof AREA_UNITS)[]]),
    priceAmount: reqNum("Enter a price — listings with prices get far more enquiries"),
    priceBasis: z.enum(["total", "per_sqft", "per_acre", "per_sqft_month"]),
    negotiable: z.string().optional().transform((v) => v === "on"),
    tenureYears: optNum, lockInYears: optNum, escalationPct: optNum, depositMonths: optNum,
    powerKva: optNum, roadWidthFt: optNum, clearHeightFt: optNum, docks: optNum,
    water: optText(80),
    titleType: z.enum(Object.keys(TITLE_TYPES) as [keyof typeof TITLE_TYPES, ...(keyof typeof TITLE_TYPES)[]]),
    cluStatus: z.enum(Object.keys(CLU_STATUS) as [keyof typeof CLU_STATUS, ...(keyof typeof CLU_STATUS)[]]),
    highway: optNum, airport: optNum, rail: optNum, port: optNum,
    highlights: optText(600),
  })
  .refine((d) => (d.dealType === "lease") === (d.priceBasis === "per_sqft_month") || d.priceBasis === "total", {
    path: ["priceBasis"],
    message: "Leases are priced per sq ft per month; sales as a total, per sq ft or per acre.",
  });

export async function createListingAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { ok: false, message: "Please log in to list a property." };
  if (user.role === "occupier") return { ok: false, message: "Switch to a lister account to post properties." };

  const raw = Object.fromEntries(form);
  const parsed = listingSchema.safeParse(raw);
  if (!parsed.success) return fail(parsed.error, form);
  const d = parsed.data;
  const pollution = form.getAll("pollution").filter((p): p is Pollution => ["white", "green", "orange", "red"].includes(String(p)));
  const cluster = clusterBySlug(d.clusterSlug)!;

  let slug = slugify(`${d.title} ${d.city}`);
  for (let i = 2; await slugTaken(slug); i++) slug = `${slugify(`${d.title} ${d.city}`)}-${i}`;

  const now = new Date().toISOString();
  const listing: Listing = {
    id: newId("l"), slug, title: d.title, summary: d.summary, assetType: d.assetType, dealType: d.dealType,
    status: user.role === "admin" ? "published" : "pending",
    ownerId: user.id, postedBy: user.listerType ?? "owner",
    clusterSlug: cluster.slug, city: d.city, district: d.district, state: cluster.state, address: d.address,
    // Prototype: approximate pin near the cluster centre until the map pin-drop step ships.
    lat: cluster.lat + (Math.random() - 0.5) * 0.08, lng: cluster.lng + (Math.random() - 0.5) * 0.08,
    area: { value: d.areaValue, unit: d.areaUnit },
    price: { amount: d.priceAmount, basis: d.priceBasis, negotiable: d.negotiable },
    lease: d.dealType === "lease" ? { tenureYears: d.tenureYears, lockInYears: d.lockInYears, escalationPct: d.escalationPct, depositMonths: d.depositMonths } : undefined,
    specs: {
      powerKva: d.powerKva, roadWidthFt: d.roadWidthFt, clearHeightFt: d.clearHeightFt, docks: d.docks, water: d.water,
      titleType: d.titleType, cluStatus: d.cluStatus, pollutionAllowed: pollution.length ? pollution : undefined, possession: "ready",
    },
    distancesKm: { highway: d.highway, airport: d.airport, rail: d.rail, port: d.port },
    highlights: (d.highlights ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6),
    verification: { level: user.kycVerified ? 1 : 0, checks: [{ key: "phone", label: "Lister phone confirmed", passed: true, at: now }] },
    createdAt: now, refreshedAt: now,
  };
  await insertListing(listing);
  revalidatePath("/dashboard");
  redirect(`/dashboard?posted=${listing.slug}`);
}

export async function listingQuickAction(listingId: string, op: "refresh" | "close" | "reopen") {
  const user = await currentUser();
  const listing = await getListingById(listingId);
  if (!user || !listing) return;
  if (listing.ownerId !== user.id && user.role !== "admin") return; // ownership enforced on the server
  const now = new Date().toISOString();
  if (op === "refresh") await updateListing(listingId, { refreshedAt: now });
  if (op === "close") await updateListing(listingId, { status: "closed" });
  if (op === "reopen" && listing.status === "closed") await updateListing(listingId, { status: "published", refreshedAt: now });
  revalidatePath("/dashboard");
  if (user.handle) revalidatePath(`/b/${user.handle}`);
}

// ---------- admin ----------

async function requireAdmin() {
  const user = await currentUser();
  if (user?.role !== "admin") throw new Error("Forbidden");
  return user;
}

export async function reviewListingAction(form: FormData) {
  await requireAdmin();
  const id = String(form.get("listingId") ?? "");
  const decision = form.get("decision");
  const level = Math.min(3, Math.max(0, Number(form.get("level") ?? 0))) as 0 | 1 | 2 | 3;
  const listing = await getListingById(id);
  if (!listing) return;
  const now = new Date().toISOString();
  if (decision === "approve") {
    const labels = ["Lister phone confirmed", "Lister KYC / RERA checked", "Title & encumbrance reviewed", "Site visited, geotagged photos"];
    await updateListing(id, {
      status: "published",
      rejectionReason: undefined,
      refreshedAt: now,
      verification: {
        level,
        verifiedAt: level > 0 ? now : undefined,
        checks: labels.map((label, i) => ({ key: `c${i}`, label, passed: i <= level, at: i <= level ? now : undefined })),
      },
    });
  } else if (decision === "reject") {
    await updateListing(id, { status: "rejected", rejectionReason: String(form.get("reason") ?? "").slice(0, 300) || "Did not meet listing guidelines." });
  }
  revalidatePath("/admin");
}

export async function leadStatusAction(form: FormData) {
  const user = await currentUser();
  if (!user) return;
  const id = String(form.get("leadId") ?? "");
  const status = z.enum(["new", "contacted", "qualified", "closed", "spam"]).safeParse(form.get("status"));
  if (!status.success) return;
  const lead = await getLeadById(id);
  if (!lead) return;
  if (user.role !== "admin" && lead.ownerId !== user.id) return;
  await updateLeadStatus(id, status.data as Lead["status"]);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}
