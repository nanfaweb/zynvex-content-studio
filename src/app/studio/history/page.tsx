import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { excerpt } from "@/lib/generations";
import { listGenerations } from "@/lib/generations-server";
import { getUser } from "@/lib/supabase/server";
import { FORMATS } from "@/lib/templates";

export const metadata: Metadata = { title: "History" };

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

async function Drafts() {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio/history");
  const drafts = await listGenerations(user.id);

  if (drafts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
        <p className="font-display text-xl">No saved drafts yet</p>
        <p className="mt-2 text-sm text-muted">Generate something in the writer and press Save to keep it here.</p>
        <Link href="/studio" className="mt-5 inline-block rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
          Open the writer
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {drafts.map((draft) => (
        <li key={draft.id}>
          <Link
            href={`/studio/history/${draft.id}`}
            className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/50"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{FORMATS[draft.format].label}</span>
              <span className="capitalize text-muted">{draft.tone}</span>
              {draft.contextFile && <span className="truncate text-muted">· from {draft.contextFile}</span>}
            </div>
            <h2 className="mt-3 line-clamp-2 font-display text-lg font-semibold leading-snug">{draft.title}</h2>
            <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{excerpt(draft.content)}</p>
            <time dateTime={draft.createdAt} className="mt-4 text-xs text-muted">
              {dateFormat.format(new Date(draft.createdAt))}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DraftsSkeleton() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="h-44 animate-pulse rounded-2xl bg-surface-2" />
      ))}
    </ul>
  );
}

export default function HistoryPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-semibold">History</h1>
      <p className="mt-1 text-sm text-muted">Every draft you save. Only you can see these.</p>
      <div className="mt-6">
        <Suspense fallback={<DraftsSkeleton />}>
          <Drafts />
        </Suspense>
      </div>
    </main>
  );
}
