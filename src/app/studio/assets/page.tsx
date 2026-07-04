import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AssetGrid } from "@/components/asset-grid";
import { AssetUploader } from "@/components/asset-uploader";
import { listAssets } from "@/lib/assets-server";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Assets" };

async function Assets() {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio/assets");
  const assets = await listAssets(user.id);
  return (
    <div className="space-y-8">
      <AssetUploader userId={user.id} />
      <section aria-labelledby="files-heading">
        <h2 id="files-heading" className="mb-3 text-sm font-semibold text-muted">
          Your files <span className="font-mono">({assets.length})</span>
        </h2>
        <AssetGrid assets={assets} />
      </section>
    </div>
  );
}

export default function AssetsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-semibold">Assets</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Assets />
        </Suspense>
      </div>
    </main>
  );
}
