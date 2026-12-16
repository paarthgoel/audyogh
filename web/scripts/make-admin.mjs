#!/usr/bin/env node
/**
 * Promote an existing account to admin. Signup never creates admins, so this is the only way in.
 * Sign up on the site first, then run from web/ with the database URL in the environment:
 *
 *   MONGODB_URI=… node scripts/make-admin.mjs you@company.com
 */
import { MongoClient } from "mongodb";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.env.MONGODB_URI) {
  console.error("Usage: MONGODB_URI=… node scripts/make-admin.mjs <email of an existing account>");
  process.exit(1);
}
const client = await new MongoClient(process.env.MONGODB_URI).connect();
try {
  const r = await client.db(process.env.MONGODB_DB ?? "audyogh").collection("users").updateOne({ email }, { $set: { role: "admin" } });
  console.log(r.matchedCount ? `${email} is now an admin. Log out and back in.` : `No account with ${email}. Sign up on the site first.`);
} finally {
  await client.close();
}
