import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create your account", robots: { index: false } };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Create your free account</h1>
      <p className="mt-2 text-muted">
        Already on Audyogh? <Link href="/login" className="font-semibold text-navy hover:underline">Log in</Link>
      </p>
      <div className="card mt-6 p-6">
        <Suspense fallback={<div className="h-96" />}>
          <WithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function WithParams({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" && ["occupier", "owner", "developer", "broker"].includes(sp.type) ? sp.type : "broker";
  return <SignupForm defaultType={type as "occupier" | "owner" | "developer" | "broker"} next={typeof sp.next === "string" ? sp.next : undefined} />;
}
