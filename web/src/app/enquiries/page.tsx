import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageSquare } from "lucide-react";
import { visitorId } from "@/lib/auth";
import { contactState } from "@/lib/contact";
import { timeAgo } from "@/lib/format";
import { getLeadsByBuyer, getListingById } from "@/lib/store";

export const metadata: Metadata = {
  title: "My enquiries",
  robots: { index: false },
};

const STATE_LABEL = {
  waiting_lister: { text: "Waiting for the lister", cls: "bg-ink/5" },
  waiting_buyer: {
    text: "Lister accepted",
    cls: "bg-accent-50 text-accent-600",
  },
  shared: { text: "Numbers shared", cls: "bg-ok-50 text-ok" },
  declined: { text: "Closed", cls: "bg-ink/5 text-muted" },
};

export default function EnquiriesPage() {
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-3xl font-semibold">My enquiries</h1>
      <p className="mt-1 text-muted">
        Conversations started from this browser. Your number stays hidden until
        you and the lister both agree.
      </p>
      <Suspense
        fallback={
          <div className="mt-8 h-60 animate-pulse rounded-[var(--radius-card)] bg-sand" />
        }
      >
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const vid = await visitorId();
  const leads = vid ? await getLeadsByBuyer(vid) : [];
  if (!leads.length) {
    return (
      <div className="mt-8 grid place-items-center rounded-[var(--radius-card)] bg-sand px-6 py-20 text-center">
        <MessageSquare className="size-8 text-accent" aria-hidden />
        <p className="mt-4 text-lg font-semibold">
          No enquiries from this browser
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Sent one from another device? Open it from the link you got after
          sending.
        </p>
        <Link href="/search" className="btn-primary mt-6">
          Browse properties
        </Link>
      </div>
    );
  }
  const listings = new Map(
    (
      await Promise.all(
        [...new Set(leads.map((l) => l.listingId!))].map(getListingById),
      )
    )
      .filter((l) => !!l)
      .map((l) => [l!.id, l!]),
  );
  return (
    <ul className="card mt-8 divide-y divide-line">
      {leads.map((ld) => {
        const s = STATE_LABEL[contactState(ld)];
        const last = ld.messages?.at(-1);
        return (
          <li key={ld.id}>
            <Link
              href={`/enquiries/${ld.id}`}
              className="flex items-center justify-between gap-4 p-4 hover:bg-ink/[0.03]"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {listings.get(ld.listingId!)?.title ??
                    "Property no longer listed"}
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted">
                  {last
                    ? `${last.from === "buyer" ? "You" : "Lister"}: ${last.body}`
                    : ld.kind === "site_visit"
                      ? "Site visit requested"
                      : "Enquiry sent"}{" "}
                  · {timeAgo(last?.at ?? ld.createdAt)}
                </span>
              </span>
              <span className={`chip shrink-0 ${s.cls}`}>{s.text}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
