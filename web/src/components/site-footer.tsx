import Link from "next/link";
import { ASSET_TYPES, CLUSTERS } from "@/lib/constants";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm leading-relaxed">
            Verified industrial land, sheds, warehouses and park plots across India, with the specs plant heads actually ask about and clear verification.
          </p>
        </div>
        <FooterCol title="Clusters" links={CLUSTERS.map((c) => ({ href: `/clusters/${c.slug}`, label: c.name }))} />
        <FooterCol
          title="Property types"
          links={Object.entries(ASSET_TYPES).map(([k, v]) => ({ href: `/search?asset=${k}`, label: v.plural }))}
        />
        <FooterCol
          title="Audyogh"
          links={[
            { href: "/requirement", label: "Requirement desk" },
            { href: "/list-property", label: "List a property" },
            { href: "/brokers", label: "For brokers" },
            { href: "/verification", label: "How verification works" },
            { href: "/compare", label: "Compare" },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:px-6">
          <span>© {2026} Audyogh</span>
          <span>Prices and details are provided by listers; verify before you transact.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/45">{title}</h3>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
