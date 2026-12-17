import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Menu } from "lucide-react";
import { currentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { isDemo } from "@/lib/store";
import { Logo } from "./logo";
import { SavedLink } from "./saved";

const NAV = [
  { href: "/search?deal=sale", label: "Buy" },
  { href: "/search?deal=lease", label: "Lease" },
  { href: "/parks", label: "Industrial parks" },
  { href: "/requirement", label: "Requirement desk" },
];

const NAV_RIGHT = [
  { href: "/list-property", label: "List property" },
  { href: "/brokers", label: "Find a broker" },
  { href: "/verification", label: "Help" },
];

/**
 * Split navigation around a centred logo: what you can find on the left, what you can do on the right.
 * Search lives on the home hero and the search page, so the header stays quiet.
 */
export function SiteHeader() {
  return (
    <>
      <Suspense fallback={null}>
        <DemoBanner />
      </Suspense>
      <header className="sticky top-0 z-40 h-16 border-b border-line bg-paper/95 backdrop-blur-xl backdrop-saturate-150">
        <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Find">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-[15px] font-medium text-ink transition-colors hover:text-accent-600">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="lg:hidden">
            <MobileMenu />
          </div>

          <Link href="/" aria-label="Audyogh home" className="justify-self-center">
            <Logo />
          </Link>

          <div className="flex items-center justify-end gap-1">
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Do">
              {NAV_RIGHT.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-[15px] font-medium text-ink transition-colors hover:text-accent-600">
                  {n.label}
                </Link>
              ))}
            </nav>
            <SavedLink />
            <Suspense fallback={<div className="h-9 w-16" />}>
              <UserNav />
            </Suspense>
          </div>
        </div>
      </header>
    </>
  );
}

function MobileMenu() {
  return (
    <details data-popover="" className="group relative">
      <summary className="btn-quiet -ml-2 cursor-pointer px-2.5" aria-label="Menu">
        <Menu className="size-5" aria-hidden />
      </summary>
      <div className="absolute top-12 left-0 w-64 rounded-2xl border border-line bg-paper p-2 shadow-[var(--shadow-pop)]">
        <form action="/search" role="search" className="mb-2">
          <label htmlFor="mob-q" className="sr-only">Search</label>
          <input id="mob-q" name="brief" placeholder="Describe what you need" className="field rounded-full" />
        </form>
        {[...NAV, ...NAV_RIGHT].map((n) => (
          <Link key={n.href} href={n.href} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-sand">
            {n.label}
          </Link>
        ))}
      </div>
    </details>
  );
}

async function DemoBanner() {
  await connection(); // decide per request, never at build time
  if (!isDemo()) return null;
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-[11px] text-white/80">
      Prototype. Listings and brokers marked <strong className="font-semibold text-white">(demo)</strong> are fictional; every other project is real.
    </div>
  );
}

async function UserNav() {
  const user = await currentUser();
  if (!user) {
    return (
      <Link href="/login" className="btn-quiet text-[15px]">
        Sign in
      </Link>
    );
  }
  return (
    <div className="flex items-center">
      <Link href={user.role === "admin" ? "/admin" : "/dashboard"} className="btn-quiet">
        <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-bold text-white" aria-hidden>
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="sr-only">{user.role === "admin" ? "Admin" : "Dashboard"}</span>
      </Link>
      <form action={logoutAction} className="hidden xl:block">
        <button className="btn-quiet text-muted">Log out</button>
      </form>
    </div>
  );
}
