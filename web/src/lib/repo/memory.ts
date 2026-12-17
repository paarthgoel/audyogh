import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DATA_VERSION, initialData } from "../initial-data";
import { isDemoMode } from "../mode";
import type { Lead, Listing, Park, Signal, User } from "../types";
import type { Proof, Repo } from "./types";

/**
 * Demo backend: in-memory, seeded with fictional data, mirrored to a JSON file so
 * local restarts keep changes. On Vercel the file is in /tmp (per instance, temporary).
 */
interface Data {
  version?: number;
  demo?: boolean;
  users: User[];
  parks: Park[];
  listings: Listing[];
  leads: Lead[];
  signals: Signal[];
}

const FILE = process.env.VERCEL ? "/tmp/audyogh-store.json" : path.join(process.cwd(), ".data", "store.json");
const g = globalThis as unknown as { __audyogh?: Data };

function data(): Data {
  if (g.__audyogh) return g.__audyogh;
  try {
    const saved = JSON.parse(fs.readFileSync(FILE, "utf8")) as Data;
    // Rebuild when the data changed or demo mode was switched, so fake data never outlives AUDYOGH_DEMO=on.
    if (saved.version !== DATA_VERSION || (saved.demo ?? true) !== isDemoMode()) throw new Error("stale store");
    g.__audyogh = saved;
  } catch {
    g.__audyogh = { version: DATA_VERSION, demo: isDemoMode(), ...initialData(isDemoMode()) };
    persist();
  }
  return g.__audyogh!;
}

function persist() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(g.__audyogh));
  } catch {
    // Read-only filesystem: memory only.
  }
}

export function weekAgo() {
  return Date.now() - 7 * 86_400_000;
}

export function emptyProof(ids: string[]): Record<string, Proof> {
  return Object.fromEntries(ids.map((id) => [id, { interested: 0, interestedWeek: 0, enquiriesWeek: 0, siteVisitsWeek: 0, viewsWeek: 0 }]));
}

export const memoryRepo: Repo = {
  listings: {
    published: async () => data().listings.filter((l) => l.status === "published"),
    bySlug: async (slug) => data().listings.find((l) => l.slug === slug),
    byId: async (id) => data().listings.find((l) => l.id === id),
    byOwner: async (ownerId) => data().listings.filter((l) => l.ownerId === ownerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    byStatus: async (status) => data().listings.filter((l) => l.status === status).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    insert: async (l) => {
      data().listings.push(l);
      persist();
    },
    update: async (id, patch) => {
      const l = data().listings.find((x) => x.id === id);
      if (!l) return undefined;
      Object.assign(l, patch);
      persist();
      return l;
    },
    slugTaken: async (slug) => data().listings.some((l) => l.slug === slug),
  },
  parks: {
    all: async () => data().parks,
    bySlug: async (slug) => data().parks.find((p) => p.slug === slug),
    byId: async (id) => data().parks.find((p) => p.id === id),
  },
  users: {
    byId: async (id) => data().users.find((u) => u.id === id),
    byEmail: async (email) => data().users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
    byHandle: async (handle) => data().users.find((u) => u.handle === handle),
    brokers: async () => data().users.filter((u) => u.role === "lister" && u.handle),
    insert: async (u) => {
      data().users.push(u);
      persist();
    },
    handleTaken: async (handle) => data().users.some((u) => u.handle === handle),
  },
  leads: {
    insert: async (l) => {
      data().leads.push(l);
      persist();
    },
    list: async ({ ownerId }) =>
      data()
        .leads.filter((l) => (ownerId ? l.ownerId === ownerId : true))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    byId: async (id) => data().leads.find((l) => l.id === id),
    setStatus: async (id, status) => {
      const l = data().leads.find((x) => x.id === id);
      if (l) {
        l.status = status;
        persist();
      }
    },
    byBuyer: async (buyerVid) =>
      data()
        .leads.filter((l) => l.buyerVid === buyerVid)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    update: async (id, patch) => {
      const l = data().leads.find((x) => x.id === id);
      if (l) {
        Object.assign(l, patch);
        persist();
      }
    },
    addMessage: async (id, message) => {
      const l = data().leads.find((x) => x.id === id);
      if (l) {
        l.messages = [...(l.messages ?? []), message];
        persist();
      }
    },
  },
  signals: {
    hasInterest: async (listingId, visitorId) => data().signals.some((s) => s.listingId === listingId && s.kind === "interest" && s.visitorId === visitorId),
    toggleInterest: async (listingId, visitorId, refHandle) => {
      const d = data();
      const i = d.signals.findIndex((s) => s.listingId === listingId && s.kind === "interest" && s.visitorId === visitorId);
      if (i >= 0) d.signals.splice(i, 1);
      else d.signals.push({ listingId, kind: "interest", visitorId, refHandle, at: new Date().toISOString() });
      persist();
      return i < 0;
    },
    recordView: async (listingId, visitorId, refHandle) => {
      const d = data();
      const today = new Date().toISOString().slice(0, 10);
      if (d.signals.some((s) => s.listingId === listingId && s.kind === "view" && s.visitorId === visitorId && s.at.startsWith(today))) return;
      d.signals.push({ listingId, kind: "view", visitorId, refHandle, at: new Date().toISOString() });
      persist();
    },
    proof: async (ids) => {
      const d = data();
      const out = emptyProof(ids);
      const since = weekAgo();
      for (const s of d.signals) {
        const p = out[s.listingId];
        if (!p) continue;
        const recent = new Date(s.at).getTime() >= since;
        if (s.kind === "interest") {
          p.interested++;
          if (recent) p.interestedWeek++;
        } else if (recent) p.viewsWeek++;
      }
      for (const l of d.leads) {
        const p = l.listingId ? out[l.listingId] : undefined;
        if (!p || new Date(l.createdAt).getTime() < since) continue;
        if (l.kind === "site_visit") p.siteVisitsWeek++;
        else if (l.kind === "enquiry") p.enquiriesWeek++;
      }
      return out;
    },
  },
};
