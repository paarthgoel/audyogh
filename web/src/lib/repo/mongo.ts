import "server-only";
import { attachDatabasePool, waitUntil } from "@vercel/functions";
import { MongoClient, type Db, type Filter, type UpdateFilter } from "mongodb";
import { buildSeed } from "../seed";
import { importedData } from "../initial-data";
import { isDemoMode } from "../mode";
import type { Lead, Listing, Park, Signal, User } from "../types";
import { emptyProof, weekAgo } from "./memory";
import type { Repo } from "./types";

/**
 * MongoDB backend. Documents use our own string `id` (not ObjectId) so ids stay stable
 * across backends and in URLs. `_id` is always projected out before returning.
 */
const g = globalThis as unknown as { __audyoghMongo?: Promise<Db> };
const NO_ID = { projection: { _id: 0 } } as const;
/** List views never need the long text; the detail page reads the full document by slug. */
const LIST = { projection: { _id: 0, description: 0, faqs: 0 } } as const;

function dbName() {
  return process.env.MONGODB_DB ?? "audyogh";
}

async function connect(): Promise<Db> {
  const client = new MongoClient(process.env.MONGODB_URI!, { maxPoolSize: 10, maxIdleTimeMS: 5000, appName: "audyogh-web", ignoreUndefined: true });
  // Lets Vercel close idle connections when a function instance suspends, so pools don't leak.
  attachDatabasePool(client);
  await client.connect();
  const db = client.db(dbName());
  await ensureSetup(db);
  return db;
}

/** Cached per server instance (serverless-friendly: one pool per warm function). */
export function db(): Promise<Db> {
  g.__audyoghMongo ??= connect().catch((e) => {
    g.__audyoghMongo = undefined;
    throw e;
  });
  return g.__audyoghMongo;
}

async function ensureSetup(db: Db) {
  await Promise.all([
    db.collection("listings").createIndexes([{ key: { id: 1 }, unique: true }, { key: { slug: 1 }, unique: true }, { key: { status: 1, clusterSlug: 1 } }, { key: { ownerId: 1 } }]),
    db.collection("users").createIndexes([{ key: { id: 1 }, unique: true }, { key: { email: 1 }, unique: true }, { key: { handle: 1 }, unique: true, sparse: true }]),
    db.collection("parks").createIndexes([{ key: { id: 1 }, unique: true }, { key: { slug: 1 }, unique: true }]),
    db.collection("leads").createIndexes([{ key: { id: 1 }, unique: true }, { key: { ownerId: 1, createdAt: -1 } }, { key: { buyerVid: 1 }, sparse: true }]),
    db.collection("signals").createIndexes([{ key: { listingId: 1, kind: 1, visitorId: 1 } }, { key: { at: 1 } }]),
  ]);
  // Seed fictional demo data into an empty database only when demo mode is on.
  if (isDemoMode() && (await db.collection("listings").estimatedDocumentCount()) === 0) {
    const s = buildSeed();
    await Promise.all([
      db.collection("users").insertMany(s.users),
      db.collection("parks").insertMany(s.parks),
      db.collection("listings").insertMany(s.listings),
      db.collection("leads").insertMany(s.leads),
      s.signals.length ? db.collection("signals").insertMany(s.signals) : null,
    ]);
  }
  await syncImport(db);
}

/**
 * Insert migrated v1 records the database doesn't have yet. Insert-only ($setOnInsert),
 * so edits made in Audyogh (verification, status, photos) are never overwritten by a re-run.
 * One exception: records still carrying the pre-rebrand source tag get their imported content
 * (photo paths, text, developer) refreshed once, so the old brand name leaves the database too.
 * A meta document records which export was applied, so warm starts skip the work.
 */
async function syncImport(db: Db) {
  const data = importedData();
  if (!data.importedAt || !data.listings.length) return;
  const meta = db.collection<{ _id: string; importedAt: string }>("meta");
  if ((await meta.findOne({ _id: "legacy-import" }))?.importedAt === data.importedAt) return;
  const upsert = <T extends { id: string }>(docs: T[]) =>
    docs.map((d) => ({ updateOne: { filter: { id: d.id }, update: { $setOnInsert: d }, upsert: true } }));
  const write = async (name: string, docs: { id: string }[]) => {
    if (!docs.length) return;
    try {
      await db.collection(name).bulkWrite(upsert(docs) as never, { ordered: false });
    } catch (e) {
      // A slug already taken by an Audyogh-native record skips that one import, not the rest.
      console.warn(`[audyogh] Import into ${name}:`, (e as Error).message);
    }
  };
  // Pre-rebrand records: the old source tag lives on in the database, so filter on its stored value.
  const PRE_REBRAND = { "source.system": { $exists: true, $ne: "legacy" } };
  const refresh = async <T extends { id: string }>(name: string, docs: T[], fields: (keyof T)[]) => {
    if (!docs.length) return;
    const ops = docs.map((d) => {
      const set: Record<string, unknown> = {};
      const unset: Record<string, ""> = {};
      for (const f of fields) {
        if (d[f] === undefined) unset[f as string] = "";
        else set[f as string] = d[f];
      }
      return { updateOne: { filter: { id: d.id, ...PRE_REBRAND }, update: { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) } } };
    });
    await db.collection(name).bulkWrite(ops as never, { ordered: false });
  };
  await write("users", data.users);
  await write("parks", data.parks);
  await write("listings", data.listings);
  await refresh("parks", data.parks, ["source", "photos", "developer", "description"]);
  await refresh("listings", data.listings, ["source", "photos", "developer", "description", "faqs", "summary"]);
  await meta.updateOne({ _id: "legacy-import" }, { $set: { importedAt: data.importedAt } }, { upsert: true });
  await meta.deleteMany({ _id: { $nin: ["legacy-import", CATALOGUE] } });
  await bumpCatalogue(db);
}

/**
 * Catalogue cache. The full published-listings and parks lists are ~3 MB together and are read
 * several times per page (home, search, parks, clusters, similar listings). Pulling them from
 * Atlas on every request made those pages take 20-30 s. Each server instance now keeps one copy
 * in memory and checks a tiny version stamp (`meta.catalogue`) per request; every write to
 * listings or parks bumps the stamp, so all instances see changes on their next request.
 * A time limit guards against edits made outside the app (scripts, Atlas UI): past it the copy
 * is still served once while a fresh one loads in the background.
 */
const CATALOGUE = "catalogue";
const MAX_AGE_MS = 10 * 60_000;
const STAMP_REUSE_MS = 1_000;
interface Snapshot<T> {
  version: string;
  at: number;
  data: Promise<T[]>;
}
const cat = globalThis as unknown as {
  __audyoghStamp?: { at: number; v: Promise<string> };
  __audyoghCat?: Record<string, Snapshot<unknown> | undefined>;
};

/** The current catalogue version. Shared for a second so one page's several reads cost one round trip. */
function catalogueVersion(): Promise<string> {
  const s = cat.__audyoghStamp;
  if (s && Date.now() - s.at < STAMP_REUSE_MS) return s.v;
  const v = db()
    .then((d) => d.collection<{ _id: string; v?: string }>("meta").findOne({ _id: CATALOGUE }))
    .then((doc) => doc?.v ?? "0");
  cat.__audyoghStamp = { at: Date.now(), v };
  v.catch(() => (cat.__audyoghStamp = undefined));
  return v;
}

async function bumpCatalogue(d?: Db) {
  cat.__audyoghStamp = undefined;
  cat.__audyoghCat = undefined;
  await (d ?? (await db())).collection<{ _id: string; v?: string }>("meta").updateOne({ _id: CATALOGUE }, { $set: { v: crypto.randomUUID() } }, { upsert: true });
}

async function cachedList<T>(key: string, load: () => Promise<T[]>): Promise<T[]> {
  const version = await catalogueVersion();
  const store = (cat.__audyoghCat ??= {});
  const snap = store[key] as Snapshot<T> | undefined;
  const start = () => {
    const next: Snapshot<T> = { version, at: Date.now(), data: load() };
    store[key] = next;
    // A failed load must not stick: drop it so the next request retries.
    next.data.catch(() => {
      if (store[key] === next) store[key] = undefined;
    });
    return next;
  };
  if (!snap || snap.version !== version) return [...(await start().data)];
  if (Date.now() - snap.at > MAX_AGE_MS) {
    snap.at = Date.now(); // one background refresh at a time
    const next = start();
    waitUntil(next.data.catch(() => undefined));
    // Keep serving the old copy until the refresh lands.
    store[key] = snap;
    next.data.then(() => (store[key] = next), () => undefined);
  }
  return [...(await snap.data)];
}

const listings = async () => (await db()).collection<Listing>("listings");
const users = async () => (await db()).collection<User>("users");
const parks = async () => (await db()).collection<Park>("parks");
const leads = async () => (await db()).collection<Lead>("leads");
const signals = async () => (await db()).collection<Signal>("signals");

const one = async <T extends object>(p: Promise<T | null>) => (await p) ?? undefined;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const mongoRepo: Repo = {
  listings: {
    published: () => cachedList("published", async () => (await listings()).find({ status: "published" }, LIST).toArray()),
    bySlug: async (slug) => one((await listings()).findOne({ slug }, NO_ID)),
    byId: async (id) => one((await listings()).findOne({ id }, NO_ID)),
    byOwner: async (ownerId) => (await listings()).find({ ownerId }, LIST).sort({ createdAt: -1 }).toArray(),
    byStatus: async (status) => (await listings()).find({ status }, LIST).sort({ createdAt: 1 }).toArray(),
    insert: async (l) => {
      await (await listings()).insertOne({ ...l });
      await bumpCatalogue();
    },
    update: async (id, patch) => {
      const unset = Object.fromEntries(Object.entries(patch).filter(([, v]) => v === undefined).map(([k]) => [k, "" as const]));
      const set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
      const res = await (await listings()).findOneAndUpdate(
        { id },
        { ...(Object.keys(set).length ? { $set: set } : {}), ...(Object.keys(unset).length ? { $unset: unset } : {}) } as UpdateFilter<Listing>,
        { returnDocument: "after", ...NO_ID },
      );
      await bumpCatalogue();
      return res ?? undefined;
    },
    slugTaken: async (slug) => (await (await listings()).countDocuments({ slug }, { limit: 1 })) > 0,
  },
  parks: {
    all: () => cachedList("parks", async () => (await parks()).find({}, NO_ID).toArray()),
    bySlug: async (slug) => one((await parks()).findOne({ slug }, NO_ID)),
    byId: async (id) => one((await parks()).findOne({ id }, NO_ID)),
  },
  users: {
    byId: async (id) => one((await users()).findOne({ id }, NO_ID)),
    // Emails are stored lowercased; exact, anchored match (no user-controlled regex).
    byEmail: async (email) => one((await users()).findOne({ email: { $regex: `^${escapeRe(email.toLowerCase())}$`, $options: "i" } } as Filter<User>, NO_ID)),
    byHandle: async (handle) => one((await users()).findOne({ handle }, NO_ID)),
    brokers: async () => (await users()).find({ role: "lister", handle: { $type: "string" } } as Filter<User>, NO_ID).toArray(),
    insert: async (u) => {
      await (await users()).insertOne({ ...u });
    },
    handleTaken: async (handle) => (await (await users()).countDocuments({ handle }, { limit: 1 })) > 0,
  },
  leads: {
    insert: async (l) => {
      await (await leads()).insertOne({ ...l });
    },
    list: async ({ ownerId }) => (await leads()).find(ownerId ? { ownerId } : {}, NO_ID).sort({ createdAt: -1 }).toArray(),
    byId: async (id) => one((await leads()).findOne({ id }, NO_ID)),
    setStatus: async (id, status) => {
      await (await leads()).updateOne({ id }, { $set: { status } });
    },
    byBuyer: async (buyerVid) => (await leads()).find({ buyerVid }, NO_ID).sort({ createdAt: -1 }).toArray(),
    update: async (id, patch) => {
      await (await leads()).updateOne({ id }, { $set: patch });
    },
    addMessage: async (id, message) => {
      await (await leads()).updateOne({ id }, { $push: { messages: message } });
    },
  },
  signals: {
    hasInterest: async (listingId, visitorId) => (await (await signals()).countDocuments({ listingId, kind: "interest", visitorId }, { limit: 1 })) > 0,
    toggleInterest: async (listingId, visitorId, refHandle) => {
      const col = await signals();
      const removed = await col.deleteOne({ listingId, kind: "interest", visitorId });
      if (removed.deletedCount) return false;
      await col.insertOne({ listingId, kind: "interest", visitorId, refHandle, at: new Date().toISOString() });
      return true;
    },
    recordView: async (listingId, visitorId, refHandle) => {
      const today = new Date().toISOString().slice(0, 10);
      await (await signals()).updateOne(
        { listingId, kind: "view", visitorId, at: { $gte: today } },
        { $setOnInsert: { listingId, kind: "view", visitorId, refHandle, at: new Date().toISOString() } },
        { upsert: true },
      );
    },
    proof: async (ids) => {
      const out = emptyProof(ids);
      if (!ids.length) return out;
      const since = new Date(weekAgo()).toISOString();
      const rows = await (await signals())
        .aggregate<{ _id: { listingId: string; kind: string }; total: number; recent: number }>([
          { $match: { listingId: { $in: ids } } },
          { $group: { _id: { listingId: "$listingId", kind: "$kind" }, total: { $sum: 1 }, recent: { $sum: { $cond: [{ $gte: ["$at", since] }, 1, 0] } } } },
        ])
        .toArray();
      for (const r of rows) {
        const p = out[r._id.listingId];
        if (r._id.kind === "interest") {
          p.interested = r.total;
          p.interestedWeek = r.recent;
        } else p.viewsWeek = r.recent;
      }
      const leadRows = await (await leads())
        .aggregate<{ _id: { listingId: string; kind: string }; n: number }>([
          { $match: { listingId: { $in: ids }, createdAt: { $gte: since }, kind: { $in: ["enquiry", "site_visit"] } } },
          { $group: { _id: { listingId: "$listingId", kind: "$kind" }, n: { $sum: 1 } } },
        ])
        .toArray();
      for (const r of leadRows) {
        if (r._id.kind === "site_visit") out[r._id.listingId].siteVisitsWeek = r.n;
        else out[r._id.listingId].enquiriesWeek = r.n;
      }
      return out;
    },
  },
};
