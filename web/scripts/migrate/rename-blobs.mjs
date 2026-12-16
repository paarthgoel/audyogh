#!/usr/bin/env node
/**
 * One-off: copy migrated project photos from the old Blob folder to properties/<projectId>/<n>.webp
 * and rewrite data/legacy-images.json to point at the new URLs. Safe to re-run (copies overwrite).
 *
 *   BLOB_READ_WRITE_TOKEN=… node scripts/migrate/rename-blobs.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { copy } from "@vercel/blob";

const FILE = path.join(process.cwd(), "data", "legacy-images.json");
const images = JSON.parse(fs.readFileSync(FILE, "utf8"));
const jobs = Object.entries(images).flatMap(([id, urls]) => urls.map((url, i) => ({ id, i, url })));
const out = {};
let done = 0;
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const j = jobs[next++];
    const to = `properties/${j.id}/${j.i}.webp`;
    const res = j.url.includes("/properties/") ? { url: j.url } : await copy(j.url, to, { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "image/webp", cacheControlMaxAge: 31536000 });
    (out[j.id] ??= [])[j.i] = res.url;
    if (++done % 200 === 0) console.log(`  ${done}/${jobs.length}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
fs.writeFileSync(FILE, JSON.stringify(out, null, 1));
console.log(`Copied ${done} photos → properties/`);
