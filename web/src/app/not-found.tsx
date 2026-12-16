import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">This page isn&apos;t here</h1>
      <p className="mt-2 text-muted">The property may have been sold, let out or removed by the lister.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/search" className="btn-primary">Search properties</Link>
        <Link href="/requirement" className="btn-ghost">Post a requirement</Link>
      </div>
    </div>
  );
}
