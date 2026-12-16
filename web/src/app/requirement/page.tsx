import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, MessageCircle, Search } from "lucide-react";
import { RequirementForm } from "@/components/requirement-form";

export const metadata: Metadata = {
  title: "Requirement desk — tell us what you need",
  description: "Share your industrial land, shed or warehouse requirement. Audyogh's team WhatsApps you matching options — including off-market stock — within 48 hours.",
};

export default function RequirementPage({ searchParams }: PageProps<"/requirement">) {
  return (
    <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="eyebrow">Requirement desk</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Tell us what you need. We&apos;ll find it.</h1>
        <p className="mt-4 text-lg text-muted">
          Most industrial deals never get listed publicly. Our team works with verified brokers, owners and developers in each cluster to find options that fit.
        </p>
        <ul className="mt-8 space-y-5">
          {[
            { Icon: Search, t: "We search listed and off-market stock", b: "Including brokers' unlisted inventory and IDC plots on transfer." },
            { Icon: MessageCircle, t: "3–5 options on WhatsApp", b: "Each as a listing card with price, power and verification status." },
            { Icon: Clock, t: "Within 48 hours, free", b: "No charge to occupiers. We earn from listers and optional services." },
          ].map(({ Icon, t, b }) => (
            <li key={t} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted">{b}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6 md:p-8">
        <Suspense fallback={<div className="h-96" />}>
          <FormWithDefaults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormWithDefaults({ searchParams }: { searchParams: PageProps<"/requirement">["searchParams"] }) {
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return <RequirementForm defaults={{ cluster: s("cluster"), asset: s("asset"), deal: s("deal") }} />;
}
