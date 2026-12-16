import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, BarChart3, Link2, RefreshCw, Users } from "lucide-react";
import { clusterBySlug } from "@/lib/constants";
import { getBrokers, getListingsByOwner, getProof } from "@/lib/store";

export const metadata: Metadata = {
  title: "Industrial property brokers & developers",
  description: "Verified industrial property brokers and developers on Audyogh. Brokers get a free storefront link, lead credit and real social proof.",
};

export default function BrokersPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">For brokers</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Brokers move India&apos;s industrial property. We built Audyogh to help you do it faster.</h1>
          <p className="mt-4 text-lg text-muted">
            Free storefront, leads credited to you, and listings that earn trust with real interest counts and verification.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup?type=broker" className="btn-primary">Create your free storefront</Link>
            <Link href="/b/sahyadri-realty" className="btn-ghost">See an example storefront</Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { Icon: Link2, t: "Your personal link", b: "audyogh.com/b/your-name — share once on WhatsApp; it's always current." },
            { Icon: RefreshCw, t: "Update stock in seconds", b: "Mark sold or let out, or confirm still available, with one tap." },
            { Icon: Users, t: "Interest you can show", b: "“22 businesses interested” — counted once per browser, never inflated." },
            { Icon: BarChart3, t: "Leads credited to you", b: "Anyone arriving via your link or ?ref tag is attributed to you." },
          ].map(({ Icon, t, b }) => (
            <div key={t} className="card p-5">
              <Icon className="size-6 text-accent" aria-hidden />
              <p className="mt-3 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-muted">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold tracking-tight">Brokers &amp; developers on Audyogh</h2>
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-ink/5" />}>
          <Directory />
        </Suspense>
      </section>
    </div>
  );
}

async function Directory() {
  const brokers = await getBrokers();
  const rows = await Promise.all(
    brokers.map(async (b) => {
      const live = (await getListingsByOwner(b.id)).filter((l) => l.status === "published");
      const proof = await getProof(live.map((l) => l.id));
      return { b, live: live.length, interested: Object.values(proof).reduce((s, p) => s + p.interested, 0) };
    }),
  );
  rows.sort((a, b) => b.live - a.live);
  if (!rows.length) {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="font-semibold">Verified brokers and developers will appear here.</p>
          <p className="text-sm text-muted">Create a free storefront, list your inventory and share one link with clients.</p>
        </div>
        <Link href="/signup?type=broker" className="btn-primary">Create your storefront</Link>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(({ b, live, interested }) => (
        <Link key={b.id} href={`/b/${b.handle}`} className="card p-5 hover:border-navy/40">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{b.company ?? b.name}</p>
            {b.kycVerified && <BadgeCheck className="size-5 text-ok" aria-label="KYC verified" />}
          </div>
          <p className="text-sm text-muted">{b.listerType === "developer" ? "Developer" : "Broker"} · {b.clusters?.map((c) => clusterBySlug(c)?.name).join(", ")}</p>
          <p className="mt-3 text-sm">
            <strong>{live}</strong> live listing{live === 1 ? "" : "s"} · <strong>{interested}</strong> interested
          </p>
        </Link>
      ))}
    </div>
  );
}
