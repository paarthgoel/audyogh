#!/usr/bin/env node
/**
 * Copy our own v1 project photos into Vercel Blob, so Audyogh never hotlinks the old site.
 * India-only, matching transform.mjs. Idempotent: photos already in the manifest are skipped.
 *
 *   LEGACY_SITE_URL=https://<old domain> BLOB_READ_WRITE_TOKEN=… node scripts/migrate/images.mjs
 *   (or put the token in ../.env.local — `vercel env pull` writes it there)
 *
 * Each photo is resized to at most 1600px wide and stored as WebP under properties/<projectId>/<n>.webp.
 * Output: data/legacy-images.json  { "<projectId>": ["https://….blob.vercel-storage.com/…", …] }
 */
import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import sharp from "sharp";

const ROOT = process.cwd();
const RAW = path.join(ROOT, ".data", "legacy-raw.json");
const OUT = path.join(ROOT, "data", "legacy-images.json");
const SITE = (process.env.LEGACY_SITE_URL ?? "").replace(/\/$/, "");
if (!SITE) throw new Error("Set LEGACY_SITE_URL to the old site's origin.");
const BASE = `${SITE}/OnlineImages`;
const UA = "AudyoghMigration/1.0 (+https://audyogh.com)";
const CONCURRENCY = 4;
const MAX_PER_PROJECT = 6;

loadEnv(path.join(ROOT, "..", ".env.local"));
loadEnv(path.join(ROOT, ".env.local"));
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error("BLOB_READ_WRITE_TOKEN is not set. Run `vercel env pull` at the repo root first.");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(RAW, "utf8"));
const manifest = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};

const jobs = [];
for (const r of raw.results) {
  const p = r.projectData;
  if (p.CountryName !== "India") continue;
  const sources = [
    ...[p.ProjectDefaultImage, p.ProjectOtherImage1, p.ProjectOtherImage2, p.ProjectOtherImage3].filter(Boolean).map((f) => `${BASE}/ProjectImages/${f}`),
    ...r.projectGallery.filter((g) => g.Type === "Photo" && g.ProjectGalleryImage).map((g) => `${BASE}/ImageImages/${g.ProjectGalleryImage}`),
  ];
  const unique = [...new Set(sources)].slice(0, MAX_PER_PROJECT);
  if (manifest[p.ProjectID]?.length) continue;
  if (unique.length) jobs.push({ id: String(p.ProjectID), sources: unique });
}
console.log(`${jobs.length} projects to copy (${Object.keys(manifest).length} already done)`);

let next = 0;
let done = 0;
let failed = 0;
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++];
    const urls = [];
    for (const [i, src] of job.sources.entries()) {
      try {
        const res = await fetch(encodeURI(decodeURI(src)), { headers: { "user-agent": UA } });
        if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
        const webp = await sharp(Buffer.from(await res.arrayBuffer()))
          .rotate()
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 78 })
          .toBuffer();
        const blob = await put(`properties/${job.id}/${i}.webp`, webp, {
          access: "public",
          contentType: "image/webp",
          addRandomSuffix: false,
          allowOverwrite: true,
          cacheControlMaxAge: 31536000,
        });
        urls.push(blob.url);
      } catch (e) {
        failed++;
        console.log(`  skip ${src}: ${e.message ?? e}`);
      }
    }
    if (urls.length) manifest[job.id] = urls;
    if (++done % 50 === 0) {
      console.log(`  ${done}/${jobs.length}`);
      save();
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
save();
console.log(`Done: ${Object.keys(manifest).length} projects with photos, ${failed} photos skipped → ${OUT}`);

function save() {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(manifest, null, 1));
}

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}
