import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { isDemo } from "@/lib/store";
import { DEMO_PASSWORD } from "@/lib/seed";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-muted">
        New here? <Link href="/signup" className="font-semibold text-navy hover:underline">Create a free account</Link>
      </p>
      <div className="card mt-6 p-6">
        <Suspense fallback={<div className="h-48" />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <DemoAccounts />
      </Suspense>
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  return <LoginForm next={typeof sp.next === "string" ? sp.next : undefined} />;
}

async function DemoAccounts() {
  await connection(); // decide per request, never at build time
  if (!isDemo()) return null;
  return (
    <div className="mt-6 rounded-xl border border-dashed border-line p-4 text-sm text-muted">
      <p className="mb-2 font-semibold text-ink">Demo accounts (password: <code>{DEMO_PASSWORD}</code>)</p>
      <ul className="space-y-1">
        <li><code>ops@audyogh.demo</code> — admin: review queue, verification, leads</li>
        <li><code>rohan@audyogh.demo</code> — broker with a storefront and leads</li>
        <li><code>arvind@audyogh.demo</code> — developer</li>
      </ul>
    </div>
  );
}
