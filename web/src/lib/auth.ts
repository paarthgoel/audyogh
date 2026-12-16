import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { getUserById } from "./store";
import type { Role, User } from "./types";

const COOKIE = "aud_session";
const VISITOR = "aud_vid";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production" && !process.env.AUDYOGH_ALLOW_DEV_SECRET) {
      throw new Error("AUTH_SECRET must be set in production");
    }
    return new TextEncoder().encode("audyogh-dev-only-secret-do-not-use-in-prod");
  }
  return new TextEncoder().encode(s);
}

export async function createSession(user: Pick<User, "id" | "role">) {
  const token = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in user, re-read from the store so role changes and deletions apply immediately. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return (payload.sub && (await getUserById(payload.sub))) || null;
  } catch {
    return null;
  }
}

export async function requireUser(roles?: Role[], next = "/dashboard"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(user.role)) redirect("/");
  return user;
}

/** Anonymous per-browser id used to dedupe "interested" taps and views. */
export async function visitorId(create = false): Promise<string | undefined> {
  const jar = await cookies();
  const existing = jar.get(VISITOR)?.value;
  if (existing || !create) return existing;
  const id = crypto.randomUUID();
  jar.set(VISITOR, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return id;
}
