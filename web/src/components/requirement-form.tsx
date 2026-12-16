"use client";

import { useActionState, startTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitRequirement, type FormState } from "@/lib/actions";
import { ASSET_TYPES, CLUSTERS, DEAL_TYPES } from "@/lib/constants";
import { FieldError } from "./field-error";

export function RequirementForm({ defaults = {} }: { defaults?: { cluster?: string; asset?: string; deal?: string } }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitRequirement, { ok: false });

  if (state.ok) {
    return (
      <div className="rounded-xl bg-ok-50 p-6 text-ok" role="status">
        <CheckCircle2 className="mb-2 size-7" aria-hidden />
        <p className="text-lg font-semibold">{state.message}</p>
        <p className="mt-1 text-sm text-ok/80">Keep WhatsApp handy — options arrive as listing cards you can forward to your team.</p>
      </div>
    );
  }

  return (
    <form
      // Submit manually instead of via the action prop: React resets forms after an action,
      // which snaps <select>s back to their first option and silently changes what users picked.
      onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-4 sm:grid-cols-2"
      noValidate
    >
      <div>
        <label className="label" htmlFor="rq-asset">Looking for</label>
        <select id="rq-asset" name="assetType" className="field" defaultValue={defaults.asset ?? ""}>
          <option value="">Any industrial property</option>
          {Object.entries(ASSET_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="rq-deal">Buy or lease</label>
        <select id="rq-deal" name="dealType" className="field" defaultValue={defaults.deal ?? ""}>
          <option value="">Either</option>
          {Object.entries(DEAL_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="rq-cluster">Where</label>
        <select id="rq-cluster" name="cluster" className="field" defaultValue={defaults.cluster ?? ""}>
          <option value="">Open to suggestions</option>
          {CLUSTERS.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label" htmlFor="rq-min">Min sq ft</label>
          <input id="rq-min" name="minSqft" defaultValue={state.values?.minSqft} inputMode="numeric" className="field" placeholder="20,000" />
        </div>
        <div>
          <label className="label" htmlFor="rq-max">Max sq ft</label>
          <input id="rq-max" name="maxSqft" defaultValue={state.values?.maxSqft} inputMode="numeric" className="field" placeholder="50,000" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="rq-power">Power needed (kVA)</label>
        <input id="rq-power" name="powerKva" defaultValue={state.values?.powerKva} inputMode="numeric" className="field" placeholder="500" />
      </div>
      <div>
        <label className="label" htmlFor="rq-budget">Budget</label>
        <input id="rq-budget" name="budget" defaultValue={state.values?.budget} className="field" placeholder="₹30/sq ft/mo or ₹4 Cr" />
      </div>
      <div>
        <label className="label" htmlFor="rq-time">When do you need it</label>
        <select id="rq-time" name="timeline" className="field">
          <option>Immediately</option>
          <option>Within 3 months</option>
          <option>3–6 months</option>
          <option>Just exploring</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="rq-company">Company</label>
        <input id="rq-company" name="company" defaultValue={state.values?.company} className="field" autoComplete="organization" />
      </div>
      <div>
        <label className="label" htmlFor="rq-name">Your name</label>
        <input id="rq-name" name="name" defaultValue={state.values?.name} className="field" autoComplete="name" required />
        <FieldError errors={state.errors?.name} />
      </div>
      <div>
        <label className="label" htmlFor="rq-phone">WhatsApp number</label>
        <input id="rq-phone" name="phone" defaultValue={state.values?.phone} className="field" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" required />
        <FieldError errors={state.errors?.phone} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="rq-msg">Anything else (industry, pollution category, crane, docks…)</label>
        <textarea id="rq-msg" name="message" defaultValue={state.values?.message} rows={3} className="field" />
      </div>
      <label className="flex items-start gap-2 text-xs text-muted sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-0.5 accent-accent" required />
        <span>I agree that Audyogh may contact me on WhatsApp or phone with matching properties.</span>
      </label>
      <div className="sm:col-span-2">
        <FieldError errors={state.errors?.consent} />
        {state.message && !state.ok && <p className="mb-2 text-sm font-medium text-red-700" role="alert">{state.message}</p>}
        <button className="btn-primary w-full sm:w-auto" disabled={pending}>
          {pending ? "Sending…" : "Get matching options in 48 hours"}
        </button>
      </div>
    </form>
  );
}
