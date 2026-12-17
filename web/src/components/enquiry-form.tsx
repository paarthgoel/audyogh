"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CalendarCheck, CheckCircle2, MessageSquare } from "lucide-react";
import { submitEnquiry, type FormState } from "@/lib/actions";
import { FieldError } from "./field-error";

export function EnquiryForm({
  listingId,
  refHandle,
  sourcePath,
  listerName,
}: {
  listingId: string;
  refHandle?: string;
  sourcePath: string;
  listerName: string;
}) {
  const [kind, setKind] = useState<"enquiry" | "site_visit">("enquiry");
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitEnquiry,
    { ok: false },
  );

  if (state.ok) {
    return (
      <div className="rounded-xl bg-ok-50 p-5 text-ok" role="status">
        <CheckCircle2 className="mb-2 size-6" aria-hidden />
        <p className="font-semibold">{state.message}</p>
        <p className="mt-1 text-sm text-ok/80">
          {listerName} can reply to you in a private conversation. Your number
          stays hidden until you both agree to share.
        </p>
        {state.href && (
          <>
            <Link href={state.href} className="btn-primary mt-4 w-full">
              Open your conversation
            </Link>
            <p className="mt-2 text-xs text-ok/80">
              Bookmark it to check replies from another device. On this browser
              it&apos;s also under{" "}
              <Link href="/enquiries" className="underline">
                My enquiries
              </Link>
              .
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3" noValidate>
      <div
        className="grid grid-cols-2 gap-1 rounded-full bg-ink/5 p-1 text-sm font-semibold"
        role="radiogroup"
        aria-label="Request type"
      >
        {(
          [
            ["enquiry", "Ask a question", MessageSquare],
            ["site_visit", "Book site visit", CalendarCheck],
          ] as const
        ).map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 ${kind === k ? "bg-paper shadow-sm" : "text-muted"}`}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="sourcePath" value={sourcePath} />
      {refHandle && <input type="hidden" name="refHandle" value={refHandle} />}

      <div>
        <label htmlFor="eq-name" className="label">
          Your name
        </label>
        <input
          id="eq-name"
          name="name"
          defaultValue={state.values?.name}
          className="field"
          autoComplete="name"
          required
        />
        <FieldError errors={state.errors?.name} />
      </div>
      <div>
        <label htmlFor="eq-phone" className="label">
          Mobile (WhatsApp)
        </label>
        <input
          id="eq-phone"
          name="phone"
          defaultValue={state.values?.phone}
          className="field"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98XXXXXXXX"
          required
        />
        <FieldError errors={state.errors?.phone} />
      </div>
      <div>
        <label htmlFor="eq-company" className="label">
          Company (optional)
        </label>
        <input
          id="eq-company"
          name="company"
          defaultValue={state.values?.company}
          className="field"
          autoComplete="organization"
        />
      </div>
      <div>
        <label htmlFor="eq-msg" className="label">
          {kind === "site_visit" ? "Preferred dates" : "Message"}
        </label>
        <textarea
          id="eq-msg"
          name="message"
          defaultValue={state.values?.message}
          rows={3}
          className="field"
          placeholder={
            kind === "site_visit"
              ? "e.g. Saturday morning or any weekday after 3 pm"
              : "e.g. Is 800 kVA available? Can the lease start in April?"
          }
        />
      </div>
      <fieldset>
        <legend className="label">Reply on</legend>
        <div className="flex gap-3 text-sm">
          {[
            ["whatsapp", "WhatsApp"],
            ["call", "Call"],
            ["email", "Email"],
          ].map(([v, l], i) => (
            <label key={v} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="channel"
                value={v}
                defaultChecked={i === 0}
                className="accent-accent"
              />{" "}
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2 text-xs text-muted">
        <input
          type="checkbox"
          name="shareNumber"
          defaultChecked={
            state.values ? state.values.shareNumber === "on" : true
          }
          className="mt-0.5 accent-accent"
        />
        <span>
          Share my number with {listerName} once they accept. Until then we talk
          in a private conversation on Audyogh.
        </span>
      </label>
      <label className="flex items-start gap-2 text-xs text-muted">
        <input
          type="checkbox"
          name="consent"
          className="mt-0.5 accent-accent"
          required
        />
        <span>
          I agree that Audyogh may contact me about this property. My number is
          never shown publicly.
        </span>
      </label>
      <FieldError errors={state.errors?.consent} />
      {!state.ok && state.message && (
        <p className="text-sm font-medium text-red-700" role="alert">
          {state.message}
        </p>
      )}
      <button className="btn-primary w-full" disabled={pending}>
        {pending
          ? "Sending…"
          : kind === "site_visit"
            ? "Request site visit"
            : "Send enquiry"}
      </button>
    </form>
  );
}
