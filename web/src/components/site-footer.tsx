import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ASSET_TYPES, CLUSTERS } from "@/lib/constants";
import { Logo } from "./logo";

const STATES = ["Gujarat", "Maharashtra", "Haryana", "Tamil Nadu", "Uttar Pradesh", "Karnataka"];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white/70">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-white md:text-3xl">Can&apos;t find the right site?</h2>
            <p className="mt-2 text-white/60">Tell us what you need. We&apos;ll send listed and off-market options on WhatsApp within 48 hours.</p>
          </div>
          <Link href="/requirement" className="btn-primary shrink-0 px-6 py-3">
            Post a requirement <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed">
              Industrial land, sheds, warehouses and park plots across India, with the specs plant heads ask about and verification you can see.
            </p>
          </div>
          <FooterCol title="Property types" links={Object.entries(ASSET_TYPES).map(([k, v]) => ({ href: `/search?asset=${k}`, label: v.plural }))} />
          <FooterCol title="Top states" links={STATES.map((s) => ({ href: `/search?state=${encodeURIComponent(s)}`, label: s }))} />
          <FooterCol title="Market guides" links={CLUSTERS.map((c) => ({ href: `/clusters/${c.slug}`, label: c.name }))} />
          <FooterCol
            title="Audyogh"
            links={[
              { href: "/parks", label: "Industrial parks" },
              { href: "/requirement", label: "Requirement desk" },
              { href: "/enquiries", label: "My enquiries" },
              { href: "/list-property", label: "List a property" },
              { href: "/brokers", label: "For brokers" },
              { href: "/verification", label: "How verification works" },
            ]}
          />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-2 py-6 text-xs text-white/45">
          <span>© 2026 Audyogh</span>
          <span>Prices and details are provided by listers and developers; verify before you transact.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-white">{title}</h3>
      <ul className="space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
