import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, ExternalLink, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listingQuickAction } from "@/lib/actions";
import { priceLabel, timeAgo } from "@/lib/format";
import { isStale } from "@/lib/search";
import { getLeads, getListingsByOwner, getProof } from "@/lib/store";
import { ShareButtons } from "@/components/share";
import { VerificationBadge } from "@/components/badges";
import { LeadsTable } from "@/components/leads-table";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink/5" />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  published: "bg-ok-50 text-ok",
  pending: "bg-warn-50 text-warn",
  rejected: "bg-red-50 text-red-700",
  closed: "bg-ink/5 text-muted",
  draft: "bg-ink/5 text-muted",
};

async function Dashboard({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const user = await requireUser(undefined, "/dashboard");
  const sp = await searchParams;
  const listings = await getListingsByOwner(user.id);
  const proof = await getProof(listings.map((l) => l.id));
  const leads = await getLeads({ ownerId: user.id });
  const viaLink = leads.filter((l) => l.refHandle && l.refHandle === user.handle).length;
  const totals = Object.values(proof).reduce((a, p) => ({ interested: a.interested + p.interested, views: a.views + p.viewsWeek }), { interested: 0, views: 0 });
  const posted = typeof sp.posted === "string" ? sp.posted : undefined;

  if (user.role === "occupier") {
    return (
      <div className="card p-8">
        <h1 className="text-2xl font-bold">Hi {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-muted">Saved searches and WhatsApp alerts arrive in the beta. Meanwhile, post a requirement and our team will find options for you.</p>
        <Link href="/requirement" className="btn-primary mt-5">Post a requirement</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {posted && (
        <div className="flex items-center gap-2 rounded-xl bg-ok-50 px-4 py-3 text-sm text-ok" role="status">
          <CheckCircle2 className="size-4" aria-hidden /> Listing submitted for review. We&apos;ll publish it within one working day.
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{user.company ?? user.name}</h1>
          <p className="text-muted">{user.listerType === "broker" ? "Broker" : user.listerType === "developer" ? "Developer" : "Owner"} dashboard</p>
        </div>
        <Link href="/list-property" className="btn-primary"><Plus className="size-4" aria-hidden /> Add listing</Link>
      </div>

      {user.handle && (
        <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="label">Your storefront link</p>
            <Link href={`/b/${user.handle}`} className="inline-flex items-center gap-1.5 font-mono text-navy hover:underline">
              audyogh.com/b/{user.handle} <ExternalLink className="size-3.5" aria-hidden />
            </Link>
            <p className="mt-1 text-xs text-muted">Share once — it always shows your current stock. Enquiries through it are credited to you ({viaLink} so far).</p>
          </div>
          <ShareButtons path={`/b/${user.handle}`} text={`My current industrial listings on Audyogh — ${user.company ?? user.name}`} />
        </section>
      )}

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi k="Live listings" v={listings.filter((l) => l.status === "published").length} />
        <Kpi k="Businesses interested" v={totals.interested} />
        <Kpi k="Views (7 days)" v={totals.views} />
        <Kpi k="New leads" v={leads.filter((l) => l.status === "new").length} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Your inventory</h2>
        {listings.length === 0 ? (
          <div className="card p-8 text-center text-muted">No listings yet. <Link href="/list-property" className="font-semibold text-navy">Add your first property</Link>.</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Interested</th>
                  <th className="px-4 py-3 font-semibold">Views 7d</th>
                  <th className="px-4 py-3 font-semibold">Availability confirmed</th>
                  <th className="px-4 py-3 font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {listings.map((l) => {
                  const p = proof[l.id];
                  return (
                    <tr key={l.id} className="align-top">
                      <td className="px-4 py-3">
                        <Link href={`/listings/${l.slug}`} className="font-semibold hover:underline">{l.title}</Link>
                        <p className="text-xs text-muted">{priceLabel(l)} · {l.city}</p>
                        <div className="mt-1"><VerificationBadge level={l.verification.level} compact /></div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`chip ${STATUS_STYLE[l.status]}`}>{l.status === "closed" ? "sold / let out" : l.status}</span>
                        {l.rejectionReason && <p className="mt-1 max-w-48 text-xs text-red-700">{l.rejectionReason}</p>}
                      </td>
                      <td className="px-4 py-3 font-semibold">{p.interested}</td>
                      <td className="px-4 py-3">{p.viewsWeek}</td>
                      <td className="px-4 py-3">
                        <span className={isStale(l) ? "font-semibold text-warn" : ""}>{timeAgo(l.refreshedAt)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {l.status === "published" && (
                            <>
                              <form action={listingQuickAction.bind(null, l.id, "refresh")}>
                                <button className="chip border border-line bg-paper hover:border-ink/30">Still available</button>
                              </form>
                              <form action={listingQuickAction.bind(null, l.id, "close")}>
                                <button className="chip border border-line bg-paper hover:border-ink/30">Mark sold / let</button>
                              </form>
                            </>
                          )}
                          {l.status === "closed" && (
                            <form action={listingQuickAction.bind(null, l.id, "reopen")}>
                              <button className="chip border border-line bg-paper hover:border-ink/30">Relist</button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Leads</h2>
        <LeadsTable leads={leads} listings={listings} viewer="lister" />
      </section>
    </div>
  );
}

function Kpi({ k, v }: { k: string; v: number }) {
  return (
    <div className="card p-5">
      <p className="text-3xl font-bold">{v}</p>
      <p className="text-sm text-muted">{k}</p>
    </div>
  );
}
