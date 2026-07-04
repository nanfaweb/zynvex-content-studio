import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/(auth)/actions";
import { Logo } from "@/components/logo";
import { NavLinks, StudioNav } from "@/components/studio-nav";
import { getUser } from "@/lib/supabase/server";

async function Account() {
  const user = await getUser();
  if (!user) return null;
  return (
    <div className="flex min-w-0 items-center gap-3 md:flex-col md:items-stretch">
      <p className="hidden min-w-0 truncate text-xs text-muted md:block" title={user.email}>
        {user.email}
      </p>
      <form action={signOut}>
        <button className="w-full rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-surface-2">Sign out</button>
      </form>
    </div>
  );
}

export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur md:h-dvh md:w-60 md:shrink-0 md:gap-8 md:border-b-0 md:border-r md:px-4 md:py-6">
        <div className="flex items-center justify-between gap-3 md:block">
          <Link href="/" aria-label="Quill home">
            <Logo />
          </Link>
          <div className="md:hidden">
            <Suspense>
              <Account />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<NavLinks pathname={null} />}>
          <StudioNav />
        </Suspense>
        <div className="mt-auto hidden md:block">
          <Suspense fallback={<div className="h-14 animate-pulse rounded-lg bg-surface-2" />}>
            <Account />
          </Suspense>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
