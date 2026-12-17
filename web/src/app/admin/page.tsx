import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { reviewListingAction } from "@/lib/actions";
import { ASSET_TYPES, CLU_STATUS, DEAL_TYPES, TITLE_TYPES, VERIFICATION_LEVELS } from "@/lib/constants";
import { formatArea, priceLabel, timeAgo } from "@/lib/format";
import { getLeads, getListingsByStatus, getPublishedListings, getUserById } from "@/lib/store";
import { LeadsTable } from "@/components/leads-table";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-ink/5" />}>
        <Admin />
      </Suspense>
    </div>
  );
}

async function Admin() {
  await requireUser(["admin"], "/admin");
  const [pending, published, leads] = await Promise.all([getListingsByStatus("pending"), getPublishedListings(), getLeads()]);
  const requirements = leads.filter((l) => l.kind === "requirement");
  const listingLeads = leads.filter((l) => l.kind !== "requirement");
  const verifiedShare = published.length ? Math.round((published.filter((l) => l.verification.level >= 2).length / published.length) * 100) : 0;
  const allListings = [...pending, ...published];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Operations</h1>
        <p className="text-muted">Review queue, verification and the lead inbox.</p>
      </div>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi k="Awaiting review" v={String(pending.length)} />
        <Kpi k="Live listings" v={String(published.length)} />
        <Kpi k="Docs or site verified" v={`${verifiedShare}%`} />
        <Kpi k="New requirements" v={String(requirements.filter((r) => r.status === "new").length)} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Review queue</h2>
        {pending.length === 0 ? (
          <div className="card p-8 text-center text-muted">Nothing waiting. New listings from brokers and owners appear here.</div>
        ) : (
          <div className="space-y-4">
            {await Promise.all(
              pending.map(async (l) => {
                const owner = await getUserById(l.ownerId);
                return (
                  <div key={l.id} className="card grid gap-5 p-5 lg:grid-cols-[1fr_340px]">
                    <div className="space-y-2">
                      <p className="text-xs text-muted">Submitted {timeAgo(l.createdAt)} by {owner?.company ?? owner?.name} ({owner?.listerType}{owner?.kycVerified ? ", KYC ✓" : ", KYC pending"})</p>
                      <Link href={`/listings/${l.slug}`} className="text-lg font-semibold hover:underline">{l.title}</Link>
                      <p className="text-sm text-muted">
                        {ASSET_TYPES[l.assetType].label} · {DEAL_TYPES[l.dealType]} · {formatArea(l.area.value, l.area.unit)} · {priceLabel(l)} · {l.city}, {l.state}
                      </p>
                      <p className="text-sm">{l.summary}</p>
                      <p className="text-xs text-muted">
                        Title: {l.specs.titleType ? TITLE_TYPES[l.specs.titleType] : "—"} · Land use: {l.specs.cluStatus ? CLU_STATUS[l.specs.cluStatus].label : "—"} · Power: {l.specs.powerKva ?? "—"} kVA
                      </p>
                    </div>
                    <form action={reviewListingAction} className="space-y-3 rounded-xl bg-sand p-4">
                      <input type="hidden" name="listingId" value={l.id} />
                      <label className="block">
                        <span className="label">Verification level on publish</span>
                        <select name="level" className="field" defaultValue={owner?.kycVerified ? "1" : "0"}>
                          {VERIFICATION_LEVELS.map((v) => <option key={v.level} value={v.level}>{v.label}</option>)}
                        </select>
                      </label>
                      <label className="block">
                        <span className="label">Rejection reason (if rejecting)</span>
                        <input name="reason" className="field" placeholder="e.g. Price missing, duplicate listing" />
                      </label>
                      <div className="flex gap-2">
                        <button name="decision" value="approve" className="btn-primary flex-1">Approve</button>
                        <button name="decision" value="reject" className="btn-ghost flex-1">Reject</button>
                      </div>
                    </form>
                  </div>
                );
              }),
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-xl font-semibold">Requirement desk</h2>
        <p className="mb-3 text-sm text-muted">Match each requirement to 3–5 listings and reply on WhatsApp within 48 hours.</p>
        <LeadsTable leads={requirements} listings={allListings} viewer="admin" />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">All listing leads</h2>
        <LeadsTable leads={listingLeads} listings={allListings} viewer="admin" />
      </section>
    </div>
  );
}

function Kpi({ k, v }: { k: string; v: string }) {
  return (
    <div className="card p-5">
      <p className="text-3xl font-bold">{v}</p>
      <p className="text-sm text-muted">{k}</p>
    </div>
  );
}
