"use client";

import { useActionState, useState } from "react";
import { signupAction, type FormState } from "@/lib/actions";
import { FieldError } from "@/components/field-error";

type T = "occupier" | "owner" | "developer" | "broker";
const TYPES: { v: T; label: string; desc: string }[] = [
  { v: "broker", label: "Broker", desc: "Free storefront link + leads" },
  { v: "owner", label: "Owner", desc: "List your land or shed" },
  { v: "developer", label: "Developer", desc: "Parks & built-to-suit" },
  { v: "occupier", label: "Buyer / tenant", desc: "Save, compare, get alerts" },
];

export function SignupForm({ defaultType, next }: { defaultType: T; next?: string }) {
  const [type, setType] = useState<T>(defaultType);
  const [state, action, pending] = useActionState<FormState, FormData>(signupAction, { ok: false });
  const err = (k: string) => state.errors?.[k];
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <fieldset>
        <legend className="label">I am a</legend>
        <div className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => (
            <label key={t.v} className={`cursor-pointer rounded-xl border p-3 text-sm ${type === t.v ? "border-navy bg-navy-50" : "border-line"}`}>
              <input type="radio" name="accountType" value={t.v} checked={type === t.v} onChange={() => setType(t.v)} className="sr-only" />
              <span className="block font-semibold">{t.label}</span>
              <span className="text-xs text-muted">{t.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" name="name" defaultValue={state.values?.name} className="field" autoComplete="name" />
          <FieldError errors={err("name")} />
        </div>
        <div>
          <label htmlFor="phone" className="label">Mobile (WhatsApp)</label>
          <input id="phone" name="phone" defaultValue={state.values?.phone} className="field" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" />
          <FieldError errors={err("phone")} />
        </div>
      </div>
      {type !== "occupier" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="company" className="label">{type === "owner" ? "Company (optional)" : "Firm name"}</label>
            <input id="company" name="company" defaultValue={state.values?.company} className="field" autoComplete="organization" />
            {type !== "owner" && <p className="mt-1 text-xs text-muted">Your storefront link is made from this name.</p>}
          </div>
          {type === "broker" && (
            <div>
              <label htmlFor="rera" className="label">RERA agent no. (optional)</label>
              <input id="rera" name="rera" defaultValue={state.values?.rera} className="field" />
            </div>
          )}
        </div>
      )}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" defaultValue={state.values?.email} type="email" className="field" autoComplete="email" />
        <FieldError errors={err("email")} />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" className="field" autoComplete="new-password" />
        <FieldError errors={err("password")} />
      </div>
      {state.message && <p className="text-sm font-medium text-red-700" role="alert">{state.message}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      <p className="text-xs text-muted">Phone OTP verification arrives in the beta. We never show your number publicly.</p>
    </form>
  );
}
