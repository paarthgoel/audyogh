import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth";
import { ListingForm } from "./listing-form";

export const metadata: Metadata = {
  title: "List your industrial property — free",
  description: "List industrial land, sheds, warehouses and park plots free on Audyogh. Brokers get a shareable storefront and leads credited to them.",
};

export default function ListPropertyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">List for free</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">List your industrial property</h1>
      <p className="mt-2 text-muted">Takes about 4 minutes. Listings with a price and power details get the most enquiries.</p>
      <Suspense fallback={<div className="card mt-8 h-96 animate-pulse" />}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="card mt-8 p-8 text-center">
        <p className="text-lg font-semibold">Create a free lister account to continue</p>
        <p className="mt-1 text-sm text-muted">So buyers know who they&apos;re dealing with, and so you can manage leads from your dashboard.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/signup?type=broker&next=/list-property" className="btn-primary">Sign up — free</Link>
          <Link href="/login?next=/list-property" className="btn-ghost">Log in</Link>
        </div>
      </div>
    );
  }
  if (user.role === "occupier") {
    return (
      <div className="card mt-8 p-8">
        <p className="font-semibold">Your account is set up as a buyer / tenant.</p>
        <p className="mt-1 text-sm text-muted">Create a separate lister account to post properties.</p>
      </div>
    );
  }
  return <ListingForm />;
}
