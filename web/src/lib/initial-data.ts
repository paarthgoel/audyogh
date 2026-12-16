import "server-only";
import fs from "node:fs";
import path from "node:path";
import { buildSeed } from "./seed";
import type { Lead, Listing, Park, Signal, User } from "./types";

export interface Dataset {
  users: User[];
  parks: Park[];
  listings: Listing[];
  leads: Lead[];
  signals: Signal[];
}

/** Bump when the shape or source of the initial data changes, so stale local stores are rebuilt. */
export const DATA_VERSION = 4;

/**
 * Projects migrated from the v1 site (before the Audyogh rebrand), produced by scripts/migrate/transform.mjs.
 * Real records: they start Unverified with no interest or views, and carry their own photos from Blob.
 * Read from disk rather than imported, so the 6 MB file stays out of the server bundle
 * (next.config.ts adds it to the deployment trace).
 */
export function importedData(): Pick<Dataset, "users" | "parks" | "listings"> & { importedAt?: string } {
  try {
    const file = path.join(process.cwd(), "data", "legacy-import.json");
    const d = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Dataset> & { importedAt?: string };
    return { importedAt: d.importedAt, users: d.users ?? [], parks: d.parks ?? [], listings: d.listings ?? [] };
  } catch (e) {
    console.warn("[audyogh] Migrated projects not loaded:", (e as Error).message);
    return { users: [], parks: [], listings: [] };
  }
}

/** Everything a fresh store starts with: real imported projects, plus fictional demo data in demo mode. */
export function initialData(demo: boolean): Dataset {
  const real = importedData();
  const demoData: Dataset = demo ? buildSeed() : { users: [], parks: [], listings: [], leads: [], signals: [] };
  return {
    users: [...demoData.users, ...real.users],
    parks: [...demoData.parks, ...real.parks],
    listings: [...demoData.listings, ...real.listings],
    leads: demoData.leads,
    signals: demoData.signals,
  };
}
