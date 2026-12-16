"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "@/lib/actions";
import { FieldError } from "@/components/field-error";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, { ok: false });
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" defaultValue={state.values?.email} type="email" autoComplete="email" className="field" required />
        <FieldError errors={state.errors?.email} />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="field" required />
        <FieldError errors={state.errors?.password} />
      </div>
      {state.message && <p className="text-sm font-medium text-red-700" role="alert">{state.message}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
