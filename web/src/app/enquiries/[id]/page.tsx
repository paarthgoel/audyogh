import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, Clock, Lock, Phone, X } from "lucide-react";
import { leadShareAction, sendLeadMessageAction } from "@/lib/actions";
import {
  buyerPhoneFor,
  contactState,
  isMasked,
  partyFor,
  type Party,
} from "@/lib/contact";
import { waLink } from "@/lib/format";
import { getLeadById, getListingById, getUserById } from "@/lib/store";
import type { Lead, User } from "@/lib/types";

export const metadata: Metadata = {
  title: "Conversation",
  robots: { index: false },
};

export default function ThreadPage({
  params,
  searchParams,
}: PageProps<"/enquiries/[id]">) {
  return (
    <div className="container-x max-w-3xl py-10">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-sand" />
        }
      >
        <Thread params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));

async function Thread({
  params,
  searchParams,
}: Pick<PageProps<"/enquiries/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const sp = await searchParams;
  const t = typeof sp.t === "string" && sp.t.length <= 64 ? sp.t : undefined;

  const lead = /^ld[\w-]{1,40}$/.test(id) ? await getLeadById(id) : undefined;
  const party = lead && isMasked(lead) ? await partyFor(lead, t) : null;
  // Same answer for "doesn't exist" and "not yours", so conversation ids can't be probed.
  if (!lead || !party) return <Private />;

  const [listing, owner] = await Promise.all([
    getListingById(lead.listingId!),
    lead.ownerId ? getUserById(lead.ownerId) : undefined,
  ]);
  const listerName = owner?.company || owner?.name || "The lister";
  const isBuyer = party === "buyer";
  const hidden = (
    <>
      <input type="hidden" name="leadId" value={lead.id} />
      {t && <input type="hidden" name="t" value={t} />}
    </>
  );

  const opening = {
    from: "buyer" as const,
    at: lead.createdAt,
    body:
      lead.message ||
      (lead.kind === "site_visit"
        ? "I'd like to book a site visit."
        : "I'm interested in this property."),
  };
  const messages = [opening, ...(lead.messages ?? [])];
  const declined = contactState(lead) === "declined";

  return (
    <>
      <p className="text-sm text-muted">
        {isBuyer
          ? "Your conversation with " + listerName
          : `${lead.kind === "site_visit" ? "Site visit request" : "Enquiry"} from ${lead.name}`}
        {party === "admin" && (
          <span className="chip ml-2 bg-ink/5">Admin view</span>
        )}
      </p>
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
        {listing ? (
          <Link href={`/listings/${listing.slug}`} className="hover:underline">
            {listing.title}
          </Link>
        ) : (
          "Property no longer listed"
        )}
      </h1>

      <ContactPanel
        lead={lead}
        party={party}
        owner={owner}
        listerName={listerName}
        hidden={hidden}
        listingTitle={listing?.title ?? "the property"}
      />

      <section aria-label="Messages" className="mt-8">
        <ol className="space-y-3">
          {messages.map((m, i) => {
            const mine = isBuyer ? m.from === "buyer" : m.from === "lister";
            return (
              <li
                key={i}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? "rounded-br-md bg-accent-50" : "rounded-bl-md bg-ink/5"}`}
                >
                  <p className="text-xs font-semibold text-muted">
                    {mine ? "You" : m.from === "buyer" ? lead.name : listerName}{" "}
                    · {when(m.at)}
                  </p>
                  <p className="mt-0.5 text-[15px] whitespace-pre-line">
                    {m.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {declined ? (
          <p className="mt-6 text-center text-sm text-muted">
            This conversation is closed.
          </p>
        ) : (
          <form
            action={sendLeadMessageAction}
            className="mt-6 flex items-end gap-2"
          >
            {hidden}
            <label htmlFor="msg-body" className="sr-only">
              Message
            </label>
            <textarea
              id="msg-body"
              name="body"
              rows={2}
              maxLength={1000}
              required
              className="field flex-1"
              placeholder={
                isBuyer ? `Message ${listerName}` : `Reply to ${lead.name}`
              }
            />
            <button className="btn-primary">Send</button>
          </form>
        )}
        {!declined && (
          <p className="mt-2 text-xs text-muted">
            <Lock className="mr-1 inline size-3" aria-hidden />
            Messages stay on Audyogh. Phone numbers are exchanged only when you
            both agree.
          </p>
        )}
      </section>
    </>
  );
}

function ContactPanel({
  lead,
  party,
  owner,
  listerName,
  hidden,
  listingTitle,
}: {
  lead: Lead;
  party: Party;
  owner?: User;
  listerName: string;
  hidden: React.ReactNode;
  listingTitle: string;
}) {
  const state = contactState(lead);
  const isBuyer = party === "buyer";
  const buyerShares = Boolean(lead.share?.buyer);

  if (state === "declined") {
    return (
      <Panel
        tone="grey"
        title={
          isBuyer
            ? `${listerName} isn't taking this forward`
            : "You declined this enquiry"
        }
      >
        {isBuyer ? (
          <>
            Your number was never shared.{" "}
            <Link href="/search" className="link">
              Find similar properties
            </Link>
          </>
        ) : (
          `${lead.name}'s number stays hidden.`
        )}
      </Panel>
    );
  }

  if (state === "shared") {
    if (isBuyer) {
      return (
        <Panel tone="ok" title="Numbers shared">
          {owner?.phone ? (
            <Reveal
              name={listerName}
              phone={owner.phone}
              text={`Hi, about ${listingTitle} on Audyogh`}
            />
          ) : (
            <p>{listerName} now has your number and will call you.</p>
          )}
          <ShareToggle hidden={hidden} on />
        </Panel>
      );
    }
    return (
      <Panel tone="ok" title="Numbers shared">
        <Reveal
          name={lead.name}
          phone={lead.phone}
          text={`Hi ${lead.name}, about ${listingTitle} on Audyogh`}
        />
      </Panel>
    );
  }

  const steps = (
    <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      <Step
        done={buyerShares}
        label={isBuyer ? "You" : lead.name}
        doneText="agreed to share"
        waitText="hasn't shared yet"
      />
      <Step
        done={Boolean(lead.share?.lister)}
        label={isBuyer ? listerName : "You"}
        doneText="accepted"
        waitText="hasn't accepted yet"
      />
    </ul>
  );

  if (isBuyer) {
    return (
      <Panel
        tone="warm"
        title={
          state === "waiting_lister"
            ? `Waiting for ${listerName}`
            : `${listerName} accepted`
        }
      >
        <p>
          {state === "waiting_lister"
            ? `Your number is hidden. ${listerName} sees it only after you both agree.`
            : buyerShares
              ? "You're both ready."
              : `Share your number to exchange contacts with ${listerName}, or keep talking here.`}
        </p>
        {steps}
        <ShareToggle hidden={hidden} on={buyerShares} />
      </Panel>
    );
  }

  const shown = buyerPhoneFor(lead, party);
  return (
    <Panel
      tone="warm"
      title={
        state === "waiting_lister"
          ? "Accept to exchange numbers"
          : `Waiting for ${lead.name}`
      }
    >
      <p>
        Buyer&apos;s number:{" "}
        <span className={shown.masked ? "" : "font-mono"}>{shown.phone}</span>
        {shown.masked
          ? " (hidden)"
          : party === "admin"
            ? " (visible to Audyogh admins only)"
            : ""}
      </p>
      {steps}
      {state === "waiting_lister" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <form action={leadShareAction}>
            {hidden}
            <input type="hidden" name="op" value="accept" />
            <button className="btn-primary">Accept and share numbers</button>
          </form>
          <form action={leadShareAction}>
            {hidden}
            <input type="hidden" name="op" value="decline" />
            <button className="btn-ghost">Decline</button>
          </form>
        </div>
      )}
    </Panel>
  );
}

function Panel({
  tone,
  title,
  children,
}: {
  tone: "ok" | "warm" | "grey";
  title: string;
  children: React.ReactNode;
}) {
  const bg =
    tone === "ok"
      ? "bg-ok-50"
      : tone === "warm"
        ? "bg-accent-50/60"
        : "bg-ink/5";
  return (
    <section
      aria-label="Contact"
      className={`mt-6 rounded-[var(--radius-card)] p-5 ${bg}`}
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-1 text-sm">{children}</div>
    </section>
  );
}

function Step({
  done,
  label,
  doneText,
  waitText,
}: {
  done: boolean;
  label: string;
  doneText: string;
  waitText: string;
}) {
  return (
    <li className="flex items-center gap-2">
      {done ? (
        <Check className="size-4 text-ok" aria-hidden />
      ) : (
        <Clock className="size-4 text-muted" aria-hidden />
      )}
      <span>
        <span className="font-semibold">{label}</span>{" "}
        {done ? doneText : waitText}
      </span>
    </li>
  );
}

function Reveal({
  name,
  phone,
  text,
}: {
  name: string;
  phone: string;
  text: string;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <span>
        <span className="font-semibold">{name}</span> ·{" "}
        <span className="font-mono">{phone}</span>
      </span>
      <a href={`tel:${phone}`} className="btn-ghost">
        <Phone className="size-4" aria-hidden /> Call
      </a>
      <a
        href={waLink(phone, text)}
        target="_blank"
        rel="noopener"
        className="btn-ghost"
      >
        WhatsApp
      </a>
    </div>
  );
}

function ShareToggle({ hidden, on }: { hidden: React.ReactNode; on: boolean }) {
  return (
    <form action={leadShareAction} className="mt-4">
      {hidden}
      <input type="hidden" name="op" value={on ? "unshare" : "share"} />
      {on ? (
        <button className="inline-flex items-center gap-1 text-sm text-muted underline">
          <X className="size-3.5" aria-hidden /> Stop sharing my number
        </button>
      ) : (
        <button className="btn-primary">Share my number</button>
      )}
    </form>
  );
}

function Private() {
  return (
    <div className="grid place-items-center rounded-[var(--radius-card)] bg-sand px-6 py-20 text-center">
      <Lock className="size-8 text-accent" aria-hidden />
      <h1 className="mt-4 text-xl font-semibold">
        This conversation is private
      </h1>
      <p className="mt-1 max-w-sm text-sm text-muted">
        Open it from the link you got when you sent the enquiry, from the
        browser you sent it on, or sign in as the lister.
      </p>
      <div className="mt-6 flex gap-2">
        <Link href="/enquiries" className="btn-ghost">
          My enquiries
        </Link>
        <Link href="/login?next=/dashboard" className="btn-primary">
          Sign in
        </Link>
      </div>
    </div>
  );
}
