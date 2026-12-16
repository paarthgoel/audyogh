import Link from "next/link";
import { leadStatusAction } from "@/lib/actions";
import { timeAgo } from "@/lib/format";
import type { Lead } from "@/lib/types";

export function LeadsTable({ leads, listings }: { leads: Lead[]; listings: { id: string; title: string; slug: string }[] }) {
  if (!leads.length) return <div className="card p-8 text-center text-muted">No leads yet. Share your storefront link to get started.</div>;
  const byId = new Map(listings.map((l) => [l.id, l]));
  return (
    <div className="card divide-y divide-line">
      {leads.map((ld) => {
        const listing = ld.listingId ? byId.get(ld.listingId) : undefined;
        return (
          <div key={ld.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
            <div className="min-w-0 space-y-1">
              <p className="font-semibold">
                {ld.name}
                {ld.company && <span className="font-normal text-muted"> · {ld.company}</span>}
                <span className="ml-2 chip bg-navy-50 text-navy">{ld.kind.replace("_", " ")}</span>
                {ld.refHandle && <span className="ml-1 chip bg-accent-50 text-accent-600">via /b/{ld.refHandle}</span>}
              </p>
              <p className="text-sm">
                <a href={`tel:${ld.phone}`} className="font-mono text-navy hover:underline">{ld.phone}</a>
                <span className="text-muted"> · prefers {ld.channel} · {timeAgo(ld.createdAt)}</span>
              </p>
              {listing && <p className="text-sm text-muted">Re: <Link href={`/listings/${listing.slug}`} className="hover:underline">{listing.title}</Link></p>}
              {ld.requirement && (
                <p className="text-sm text-muted">
                  Needs: {[ld.requirement.assetType, ld.requirement.dealType, ld.requirement.cluster, ld.requirement.minSqft && `${ld.requirement.minSqft}+ sq ft`, ld.requirement.powerKva && `${ld.requirement.powerKva} kVA`, ld.requirement.budget, ld.requirement.timeline].filter(Boolean).join(" · ")}
                </p>
              )}
              {ld.message && <p className="max-w-2xl text-sm">“{ld.message}”</p>}
            </div>
            <form action={leadStatusAction} className="flex items-center gap-2">
              <input type="hidden" name="leadId" value={ld.id} />
              <label className="sr-only" htmlFor={`st-${ld.id}`}>Status</label>
              <select id={`st-${ld.id}`} name="status" defaultValue={ld.status} className="field w-auto py-1.5">
                {["new", "contacted", "qualified", "closed", "spam"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="chip border border-line bg-paper py-2 hover:border-ink/30">Save</button>
            </form>
          </div>
        );
      })}
    </div>
  );
}

