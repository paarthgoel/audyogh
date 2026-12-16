import type { Metadata } from "next";
import { VERIFICATION_LEVELS } from "@/lib/constants";
import { VerificationBadge } from "@/components/badges";

export const metadata: Metadata = {
  title: "How verification works",
  description: "What Audyogh's KYC, Documents verified and Site verified badges mean, and how stale listings are handled.",
};

export default function VerificationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Trust</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">How verification works</h1>
      <p className="mt-4 text-lg text-muted">
        “Verified” means nothing without evidence. On Audyogh every badge says exactly what was checked, and when.
      </p>
      <ol className="mt-10 space-y-4">
        {VERIFICATION_LEVELS.map((v) => (
          <li key={v.level} className="card flex gap-4 p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-50 font-bold text-navy">{v.level}</span>
            <div>
              <VerificationBadge level={v.level} />
              <p className="mt-2 text-sm">{v.desc}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 space-y-4 text-sm leading-relaxed text-ink/85">
        <h2 className="text-xl font-semibold text-ink">Keeping listings fresh</h2>
        <p>Listers confirm availability with one tap. A listing not confirmed for 90 days is flagged as stale; after 120 days it is unpublished until reconfirmed.</p>
        <h2 className="pt-4 text-xl font-semibold text-ink">Interest counts</h2>
        <p>
          “Businesses interested” counts one tap per browser per listing. Listers cannot count their own interest, and our team can reset counts on any listing that looks gamed.
          Numbers below 3 are not shown.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-ink">What verification is not</h2>
        <p>It reduces risk, but it is not legal advice or a title guarantee. Always run your own title search before paying any advance.</p>
      </div>
    </div>
  );
}
