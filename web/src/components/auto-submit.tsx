"use client";

/** A select that submits its GET form on change (sort, quick filters). Works without JS via the form's button. */
export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
