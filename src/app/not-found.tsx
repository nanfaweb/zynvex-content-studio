import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-20 text-center">
      <div>
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">This page isn&apos;t here</h1>
        <p className="mt-2 text-sm text-muted">The draft may have been deleted, or the link is wrong.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/studio/history" className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2">
            Your drafts
          </Link>
          <Link href="/" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
