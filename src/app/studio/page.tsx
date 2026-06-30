import { Suspense } from "react";
import { redirect } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { getUser } from "@/lib/supabase/server";

async function Account() {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio");
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted">Signed in as {user.email}</p>
      <form action={signOut}>
        <button className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-surface-2">Sign out</button>
      </form>
    </div>
  );
}

export default function StudioPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-semibold">Studio</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Account />
        </Suspense>
      </div>
    </main>
  );
}
