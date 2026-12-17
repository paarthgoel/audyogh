import Link from "next/link";
import { leadShareAction, leadStatusAction } from "@/lib/actions";
import { buyerPhoneFor, contactState, isMasked } from "@/lib/contact";
import { timeAgo } from "@/lib/format";
import type { Lead } from "@/lib/types";

const CONTACT_LABEL = {
  waiting_lister: { text: "Needs your answer", cls: "bg-accent-50 text-accent-600" },
  waiting_buyer: { text: "Accepted · buyer's number pending", cls: "bg-ink/5" },
  shared: { text: "Numbers shared", cls: "bg-ok-50 text-ok" },
  declined: { text: "Declined", cls: "bg-ink/5 text-muted" },
};

/**
 * Leads for a lister (`viewer="lister"`) or the Audyogh desk (`viewer="admin"`).
 * Masked contact: a lister sees the buyer's number only after both sides opt in.
 */
export function LeadsTable({
  leads,
  listings,
  viewer,
}: {
  leads: Lead[];
  listings: { id: string; title: string; slug: string }[];
  viewer: "lister" | "admin";
}) {
  if (!leads.length) return <div className="card p-8 text-center text-muted">No leads yet. Share your storefront link to get started.</div>;
  const byId = new Map(listings.map((l) => [l.id, l]));
  return (
    <div className="card divide-y divide-line">
      {leads.map((ld) => {
        const listing = ld.listingId ? byId.get(ld.listingId) : undefined;
        const shown = buyerPhoneFor(ld, viewer);
        const contact = isMasked(ld) ? CONTACT_LABEL[contactState(ld)] : undefined;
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
                {shown.masked ? (
                  <span className="text-muted" title="Hidden until you both agree to share numbers">{shown.phone}</span>
                ) : (
                  <a href={`tel:${shown.phone}`} className="font-mono text-navy hover:underline">{shown.phone}</a>
                )}
                <span className="text-muted"> · prefers {ld.channel} · {timeAgo(ld.createdAt)}</span>
              </p>
              {listing && <p className="text-sm text-muted">Re: <Link href={`/listings/${listing.slug}`} className="hover:underline">{listing.title}</Link></p>}
              {ld.requirement && (
                <p className="text-sm text-muted">
                  Needs: {[ld.requirement.assetType, ld.requirement.dealType, ld.requirement.cluster, ld.requirement.minSqft && `${ld.requirement.minSqft}+ sq ft`, ld.requirement.powerKva && `${ld.requirement.powerKva} kVA`, ld.requirement.budget, ld.requirement.timeline].filter(Boolean).join(" · ")}
                </p>
              )}
              {ld.message && <p className="max-w-2xl text-sm">“{ld.message}”</p>}
              {contact && (
                <p className="flex flex-wrap items-center gap-2 pt-1 text-sm">
                  <span className={`chip ${contact.cls}`}>{contact.text}</span>
                  <Link href={`/enquiries/${ld.id}`} className="link">
                    Open conversation{ld.messages?.length ? ` (${ld.messages.length} ${ld.messages.length === 1 ? "reply" : "replies"})` : ""}
                  </Link>
                </p>
              )}
              {contact && contactState(ld) === "waiting_lister" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <form action={leadShareAction}>
                    <input type="hidden" name="leadId" value={ld.id} />
                    <input type="hidden" name="op" value="accept" />
                    <button className="btn-primary py-1.5 text-sm">Accept and share numbers</button>
                  </form>
                  <form action={leadShareAction}>
                    <input type="hidden" name="leadId" value={ld.id} />
                    <input type="hidden" name="op" value="decline" />
                    <button className="btn-ghost py-1.5 text-sm">Decline</button>
                  </form>
                </div>
              )}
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

