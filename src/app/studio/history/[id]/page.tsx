import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { deleteGeneration } from "@/app/studio/actions";
import { CopyButton } from "@/components/copy-button";
import { Markdown } from "@/components/markdown";
import { getGeneration } from "@/lib/generations-server";
import { getUser } from "@/lib/supabase/server";
import { FORMATS } from "@/lib/templates";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

async function Draft({ params }: { params: PageProps<"/studio/history/[id]">["params"] }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/studio/history/${encodeURIComponent(id)}`);
  const draft = await getGeneration(user.id, id);
  if (!draft) notFound();

  return (
    <article>
      <h1 className="sr-only">{draft.title}</h1>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{FORMATS[draft.format].label}</span>
        <span className="capitalize text-muted">{draft.tone}</span>
        <time dateTime={draft.createdAt} className="text-muted">
          · {dateFormat.format(new Date(draft.createdAt))} UTC
        </time>
      </div>

      <details className="mt-4 rounded-xl border border-line bg-surface-2/60 px-4 py-3 text-sm">
        <summary className="cursor-pointer font-semibold">Brief{draft.contextFile && ` · grounded in ${draft.contextFile}`}</summary>
        <p className="mt-2 whitespace-pre-wrap text-muted">{draft.brief}</p>
      </details>

      <section aria-label="Draft" className="mt-5 rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3">
          <p className="text-sm font-semibold">Draft</p>
          <div className="flex items-center gap-1">
            <CopyButton text={draft.content} />
            <form action={deleteGeneration}>
              <input type="hidden" name="id" value={draft.id} />
              <button type="submit" className="rounded-lg px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/10">
                Delete
              </button>
            </form>
          </div>
        </div>
        <div className="px-5 py-5 sm:px-7">
          <Markdown>{draft.content}</Markdown>
        </div>
      </section>
    </article>
  );
}

export default function DraftPage({ params }: PageProps<"/studio/history/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/studio/history" className="text-sm font-medium text-muted hover:text-ink">
        ← All drafts
      </Link>
      <div className="mt-4">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" />}>
          <Draft params={params} />
        </Suspense>
      </div>
    </main>
  );
}
