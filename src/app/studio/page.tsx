import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Writer } from "@/components/writer";
import { listTextAssets } from "@/lib/assets-server";
import { getUser } from "@/lib/supabase/server";

async function WriterWithFiles() {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio");
  return <Writer textFiles={await listTextAssets(user.id)} />;
}

function WriterSkeleton() {
  return (
    <div aria-hidden className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="h-[34rem] animate-pulse rounded-2xl bg-surface-2" />
      <div className="h-96 animate-pulse rounded-2xl bg-surface-2" />
    </div>
  );
}

export default function StudioPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-semibold">Write</h1>
      <p className="mt-1 text-sm text-muted">Pick a format, describe what you need, and save the drafts you like.</p>
      <div className="mt-6">
        <Suspense fallback={<WriterSkeleton />}>
          <WriterWithFiles />
        </Suspense>
      </div>
    </main>
  );
}
