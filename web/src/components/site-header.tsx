import Link from "next/link";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { isDemo } from "@/lib/store";
import { Logo } from "./logo";

const NAV = [
  { href: "/search", label: "Find property" },
  { href: "/parks", label: "Industrial parks" },
  { href: "/brokers", label: "Brokers" },
  { href: "/requirement", label: "Requirement desk" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-sand/90 backdrop-blur">
      <Suspense fallback={null}>
        <DemoBanner />
      </Suspense>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Audyogh home" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-ink/5 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Suspense fallback={<div className="h-9 w-20" />}>
            <UserNav />
          </Suspense>
          <Link href="/list-property" className="btn-primary hidden sm:inline-flex">
            List property — free
          </Link>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 md:hidden" aria-label="Main mobile">
        {[...NAV, { href: "/list-property", label: "List property" }].map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-ink/80 hover:bg-ink/5">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

async function DemoBanner() {
  if (!isDemo()) return null;
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-white/85">
      Prototype. Listings, brokers and companies marked <strong className="text-white">(demo)</strong> are fictional; projects carried over from Indlay are real.
    </div>
  );
}

async function UserNav() {
  const user = await currentUser();
  if (!user) {
    return (
      <Link href="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-ink/5">
        Log in
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <Link href={user.role === "admin" ? "/admin" : "/dashboard"} className="rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-ink/5">
        {user.role === "admin" ? "Admin" : "Dashboard"}
      </Link>
      <form action={logoutAction}>
        <button className="rounded-full px-3 py-2 text-sm text-muted hover:bg-ink/5 hover:text-ink">Log out</button>
      </form>
    </div>
  );
}
