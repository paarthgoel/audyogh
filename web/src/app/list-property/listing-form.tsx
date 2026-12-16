"use client";

import { useActionState, useState, startTransition } from "react";
import { createListingAction, type FormState } from "@/lib/actions";
import { AREA_UNITS, ASSET_TYPES, CLU_STATUS, CLUSTERS, DEAL_TYPES, TITLE_TYPES } from "@/lib/constants";
import { FieldError } from "@/components/field-error";

const STEPS = [
  { key: "basics", label: "Basics", fields: ["title", "summary", "assetType", "dealType"] },
  { key: "location", label: "Location", fields: ["clusterSlug", "city", "district", "address"] },
  { key: "price", label: "Size & price", fields: ["areaValue", "areaUnit", "priceAmount", "priceBasis"] },
  { key: "specs", label: "Specs & compliance", fields: ["powerKva", "titleType", "cluStatus"] },
  { key: "extras", label: "Connectivity", fields: ["highway", "highlights"] },
] as const;

export function ListingForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createListingAction, { ok: false });
  const [step, setStep] = useState(0);
  const [deal, setDeal] = useState("sale");
  const v = (k: string) => state.values?.[k];
  const e = (k: string) => state.errors?.[k];

  // Jump to the first step with a server-side error (adjusting state during render, not in an effect).
  const [seenErrors, setSeenErrors] = useState(state.errors);
  if (state.errors !== seenErrors) {
    setSeenErrors(state.errors);
    const i = STEPS.findIndex((s) => s.fields.some((f) => state.errors?.[f]));
    if (i >= 0) setStep(i);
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
      className="mt-8"
      noValidate
    >
      <ol className="mb-6 flex flex-wrap gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s.key}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={`chip border px-3 py-1.5 ${i === step ? "border-navy bg-navy text-white" : i < step ? "border-ok/30 bg-ok-50 text-ok" : "border-line bg-paper text-muted"}`}
            >
              {i + 1}. {s.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="card p-6 md:p-8">
        {/* All steps stay mounted so every field submits; only the active one is visible. */}
        <Step show={step === 0} title="What are you listing?">
          <Grid>
            <Field label="Property type" error={e("assetType")}>
              <select name="assetType" className="field" defaultValue={v("assetType") ?? "land"}>
                {Object.entries(ASSET_TYPES).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
              </select>
            </Field>
            <Field label="Deal" error={e("dealType")}>
              <select name="dealType" className="field" value={deal} onChange={(ev) => setDeal(ev.target.value)}>
                {Object.entries(DEAL_TYPES).map(([k, x]) => <option key={k} value={k}>{x}</option>)}
              </select>
            </Field>
          </Grid>
          <Field label="Title" error={e("title")} hint="e.g. “40,000 sq ft PEB shed with 10 T crane, Chakan”">
            <input name="title" className="field" defaultValue={v("title")} maxLength={110} />
          </Field>
          <Field label="Description" error={e("summary")}>
            <textarea name="summary" rows={4} className="field" defaultValue={v("summary")} placeholder="Condition, previous use, approvals in hand, why it's a good fit…" />
          </Field>
        </Step>

        <Step show={step === 1} title="Where is it?">
          <Grid>
            <Field label="Cluster" error={e("clusterSlug")}>
              <select name="clusterSlug" className="field" defaultValue={v("clusterSlug") ?? ""}>
                <option value="" disabled>Choose a cluster</option>
                {CLUSTERS.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.state})</option>)}
              </select>
            </Field>
            <Field label="Town / city" error={e("city")}><input name="city" className="field" defaultValue={v("city")} /></Field>
            <Field label="District" error={e("district")}><input name="district" className="field" defaultValue={v("district")} /></Field>
            <Field label="Village / locality / MIDC phase" error={e("address")}><input name="address" className="field" defaultValue={v("address")} /></Field>
          </Grid>
          <p className="text-xs text-muted">The exact address is shared only with people who enquire. A map pin-drop step comes in the beta.</p>
        </Step>

        <Step show={step === 2} title="Size and price">
          <Grid>
            <Field label="Area" error={e("areaValue")}><input name="areaValue" inputMode="decimal" className="field" defaultValue={v("areaValue")} placeholder="40,000" /></Field>
            <Field label="Unit" error={e("areaUnit")}>
              <select name="areaUnit" className="field" defaultValue={v("areaUnit") ?? "sqft"}>
                {Object.entries(AREA_UNITS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
              </select>
            </Field>
            <Field label={deal === "lease" ? "Rent (₹)" : "Price (₹)"} error={e("priceAmount")} hint={deal === "lease" ? "Per sq ft per month, e.g. 32" : "e.g. 85000000 for ₹8.5 Cr, or 3,20,00,000 per acre"}>
              <input name="priceAmount" inputMode="decimal" className="field" defaultValue={v("priceAmount")} />
            </Field>
            <Field label="Price is" error={e("priceBasis")}>
              <select name="priceBasis" className="field" key={deal} defaultValue={deal === "lease" ? "per_sqft_month" : (v("priceBasis") ?? "total")}>
                {deal === "lease" ? (
                  <option value="per_sqft_month">per sq ft per month</option>
                ) : (
                  <>
                    <option value="total">total</option>
                    <option value="per_sqft">per sq ft</option>
                    <option value="per_acre">per acre</option>
                  </>
                )}
              </select>
            </Field>
          </Grid>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="negotiable" defaultChecked className="accent-accent" /> Price is negotiable</label>
          {deal === "lease" && (
            <Grid cols={4}>
              <Field label="Tenure (yrs)"><input name="tenureYears" inputMode="numeric" className="field" defaultValue={v("tenureYears")} placeholder="9" /></Field>
              <Field label="Lock-in (yrs)"><input name="lockInYears" inputMode="numeric" className="field" defaultValue={v("lockInYears")} placeholder="3" /></Field>
              <Field label="Escalation %/yr"><input name="escalationPct" inputMode="decimal" className="field" defaultValue={v("escalationPct")} placeholder="5" /></Field>
              <Field label="Deposit (months)"><input name="depositMonths" inputMode="numeric" className="field" defaultValue={v("depositMonths")} placeholder="6" /></Field>
            </Grid>
          )}
        </Step>

        <Step show={step === 3} title="Specs and compliance">
          <Grid cols={4}>
            <Field label="Power (kVA)" error={e("powerKva")}><input name="powerKva" inputMode="numeric" className="field" defaultValue={v("powerKva")} /></Field>
            <Field label="Road width (ft)"><input name="roadWidthFt" inputMode="numeric" className="field" defaultValue={v("roadWidthFt")} /></Field>
            <Field label="Clear height (ft)"><input name="clearHeightFt" inputMode="numeric" className="field" defaultValue={v("clearHeightFt")} /></Field>
            <Field label="Docks"><input name="docks" inputMode="numeric" className="field" defaultValue={v("docks")} /></Field>
          </Grid>
          <Grid>
            <Field label="Water source"><input name="water" className="field" defaultValue={v("water")} placeholder="MIDC line, borewell…" /></Field>
            <Field label="Title" error={e("titleType")}>
              <select name="titleType" className="field" defaultValue={v("titleType") ?? "freehold"}>
                {Object.entries(TITLE_TYPES).map(([k, x]) => <option key={k} value={k}>{x}</option>)}
              </select>
            </Field>
            <Field label="Land use status" error={e("cluStatus")}>
              <select name="cluStatus" className="field" defaultValue={v("cluStatus") ?? "industrial_zone"}>
                {Object.entries(CLU_STATUS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
              </select>
            </Field>
          </Grid>
          <fieldset>
            <legend className="label">Pollution categories allowed</legend>
            <div className="flex flex-wrap gap-4 text-sm">
              {["white", "green", "orange", "red"].map((p) => (
                <label key={p} className="flex items-center gap-1.5 capitalize">
                  <input type="checkbox" name="pollution" value={p} defaultChecked={p !== "red"} className="accent-accent" /> {p}
                </label>
              ))}
            </div>
          </fieldset>
        </Step>

        <Step show={step === 4} title="Connectivity and highlights">
          <Grid cols={4}>
            <Field label="Highway (km)"><input name="highway" inputMode="decimal" className="field" defaultValue={v("highway")} /></Field>
            <Field label="Airport (km)"><input name="airport" inputMode="decimal" className="field" defaultValue={v("airport")} /></Field>
            <Field label="Railway (km)"><input name="rail" inputMode="decimal" className="field" defaultValue={v("rail")} /></Field>
            <Field label="Seaport (km)"><input name="port" inputMode="decimal" className="field" defaultValue={v("port")} /></Field>
          </Grid>
          <Field label="Highlights (one per line)" error={e("highlights")}>
            <textarea name="highlights" rows={4} className="field" defaultValue={v("highlights")} placeholder={"10 T EOT crane\nFire NOC valid\nCompound wall"} />
          </Field>
          <div className="rounded-xl bg-navy-50 p-4 text-sm text-navy">
            After you submit, the Audyogh team reviews the listing (usually within one working day). Share documents later to get a
            <strong> Documents verified</strong> badge, which ranks you higher.
          </div>
        </Step>

        {state.message && !state.ok && <p className="mt-4 text-sm font-medium text-red-700" role="alert">{state.message}</p>}

        <div className="mt-8 flex justify-between gap-3 border-t border-line pt-5">
          <button type="button" className="btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </button>
          {step < STEPS.length - 1 ? (
            // Distinct keys: otherwise React reuses the element and the click that reveals Submit also submits.
            <button key="next" type="button" className="btn-primary" onClick={() => setStep((s) => s + 1)}>Continue</button>
          ) : (
            <button key="submit" type="submit" className="btn-primary" disabled={pending}>{pending ? "Submitting…" : "Submit for review"}</button>
          )}
        </div>
      </div>
    </form>
  );
}

function Step({ show, title, children }: { show: boolean; title: string; children: React.ReactNode }) {
  return (
    <section hidden={!show} className="space-y-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Grid({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 4 }) {
  return <div className={`grid gap-4 ${cols === 4 ? "grid-cols-2 md:grid-cols-4" : "sm:grid-cols-2"}`}>{children}</div>;
}

function Field({ label, error, hint, children }: { label: string; error?: string[]; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      <FieldError errors={error} />
    </label>
  );
}
