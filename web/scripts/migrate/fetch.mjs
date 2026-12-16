#!/usr/bin/env node
/**
 * Export project records from our previous site (v1, before the Audyogh rebrand) for migration.
 * Reads the sitemap, fetches each project page politely, and extracts the embedded project record.
 *
 *   LEGACY_SITE_URL=https://<old domain> node scripts/migrate/fetch.mjs [--limit N]
 *
 * Output: .data/legacy-raw.json (git-ignored). India-only filtering happens in transform.mjs.
 */
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.LEGACY_SITE_URL ?? "").replace(/\/$/, "");
if (!BASE) throw new Error("Set LEGACY_SITE_URL to the old site's origin.");
const OUT = path.join(process.cwd(), ".data", "legacy-raw.json");
const UA = "AudyoghMigration/1.0 (+https://audyogh.com)";
const CONCURRENCY = 4;
const PAUSE_MS = 250;
const limitArg = process.argv.indexOf("--limit");
const LIMIT = limitArg > 0 ? Number(process.argv[limitArg + 1]) : Infinity;

// Static pages and section indexes: everything else at the top level is a project page.
const STATIC = new Set(["", "properties", "blogs", "services", "advisory", "about-us", "contact-us", "privacy-policy", "terms-and-conditions", "login", "register", "wishlist", "compare", "faq", "careers"]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(1000 * i);
    }
  }
}

/** Concatenate the RSC flight chunks embedded in the HTML. */
function flight(html) {
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let out = "";
  for (const m of html.matchAll(re)) out += JSON.parse(`"${m[1]}"`);
  return out;
}

/** Parse the JSON value that starts at `start` (balanced braces, string-aware). */
function sliceJson(s, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) return JSON.parse(s.slice(start, i + 1));
    }
  }
  throw new Error("unbalanced JSON");
}

/** Resolve "$24"-style references to RSC text rows ("24:T<hexlen>,<text>"). */
function resolveText(payload, ref) {
  if (typeof ref !== "string" || !/^\$[0-9a-f]+$/.test(ref)) return ref;
  const id = ref.slice(1);
  const m = new RegExp(`(?<![0-9a-zA-Z])${id}:T([0-9a-f]+),`).exec(payload);
  if (!m) return null;
  const start = m.index + m[0].length;
  // Length is in UTF-8 bytes; slice by bytes.
  const bytes = Buffer.from(payload.slice(start), "utf8");
  return bytes.subarray(0, parseInt(m[1], 16)).toString("utf8");
}

function extract(html, url) {
  const payload = flight(html);
  const at = payload.indexOf('"initialProject":');
  if (at < 0) return null;
  const project = sliceJson(payload, at + '"initialProject":'.length);
  const d = project.projectData ?? {};
  for (const k of Object.keys(d)) if (typeof d[k] === "string" && /^\$[0-9a-f]+$/.test(d[k])) d[k] = resolveText(payload, d[k]);
  // Optional JSON-LD (has geo + FAQ)
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try { return JSON.parse(m[1]); } catch { return null; }
  }).filter(Boolean);
  return { url, ...project, jsonLd: ld };
}

const sitemap = await get(`${BASE}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1])
  .filter((u) => {
    const p = new URL(u).pathname.replace(/^\/|\/$/g, "");
    return p && !p.includes("/") && !STATIC.has(p);
  })
  .slice(0, LIMIT);

console.log(`Fetching ${urls.length} project pages…`);
const results = [];
const failures = [];
let next = 0;
async function worker() {
  while (next < urls.length) {
    const url = urls[next++];
    try {
      const rec = extract(await get(url), url);
      if (rec) results.push(rec);
      else failures.push({ url, error: "no project record" });
    } catch (e) {
      failures.push({ url, error: String(e.message ?? e) });
    }
    if ((results.length + failures.length) % 50 === 0) console.log(`  ${results.length + failures.length}/${urls.length}`);
    await sleep(PAUSE_MS);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString(), results, failures }, null, 1));
console.log(`Done: ${results.length} records, ${failures.length} failures → ${OUT}`);
for (const f of failures.slice(0, 10)) console.log("  fail", f.url, f.error);
