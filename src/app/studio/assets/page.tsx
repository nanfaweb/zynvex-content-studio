import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AssetUploader } from "@/components/asset-uploader";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Assets" };

async function Uploader() {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio/assets");
  return <AssetUploader userId={user.id} />;
}

export default function AssetsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-semibold">Assets</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Uploader />
        </Suspense>
      </div>
    </main>
  );
}
