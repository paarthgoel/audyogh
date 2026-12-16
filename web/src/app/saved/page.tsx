import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Heart } from "lucide-react";
import { getListingById, getProof, proofLines } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { ListingCard } from "@/components/listing-card";
import { SavedSync } from "@/components/saved-sync";

export const metadata: Metadata = { title: "Saved properties", robots: { index: false } };

export default function SavedPage({ searchParams }: PageProps<"/saved">) {
  return (
    <div className="container-x py-12">
      <h1 className="text-3xl font-semibold">Saved properties</h1>
      <p className="mt-1 text-muted">Your shortlist is kept in this browser. Share it with your team using Compare.</p>
      <Suspense fallback={<div className="mt-8 h-80 animate-pulse rounded-2xl bg-sand" />}>
        <SavedGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SavedGrid({ searchParams }: { searchParams: PageProps<"/saved">["searchParams"] }) {
  const sp = await searchParams;
  const ids = (typeof sp.ids === "string" ? sp.ids : "").split(",").filter((x) => /^[\w-]{1,40}$/.test(x)).slice(0, 50);
  const listings = (await Promise.all(ids.map(getListingById))).filter((l): l is Listing => !!l && (l.status === "published" || l.status === "closed"));
  const proof = await getProof(listings.map((l) => l.id));
  return (
    <>
      <SavedSync ids={ids} />
      {listings.length === 0 ? (
        <div className="mt-8 grid place-items-center rounded-[var(--radius-card)] bg-sand px-6 py-20 text-center">
          <Heart className="size-8 text-accent" aria-hidden />
          <p className="mt-4 text-lg font-semibold">Nothing saved yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">Tap the heart on any property to add it to your shortlist.</p>
          <Link href="/search" className="btn-primary mt-6">Browse properties</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} proof={proofLines(proof[l.id])} />
          ))}
        </div>
      )}
    </>
  );
}
