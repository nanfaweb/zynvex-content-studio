import Link from "next/link";
import { Logo } from "@/components/logo";
import { FORMATS, type FormatId } from "@/lib/templates";

const FEATURES = [
  {
    title: "Six formats, one brief",
    body: "Blog posts, product copy, social threads, newsletters, SEO meta and rewrites, each with its own prompt template, tone and length.",
  },
  {
    title: "Grounded in your files",
    body: "Upload notes or a product sheet and pick it as reference material. Quill writes from your facts instead of inventing them.",
  },
  {
    title: "Private by default",
    body: "Supabase Auth with row level security on every draft and a private storage bucket. Nobody else can read your work.",
  },
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -top-48 right-[-10rem] size-[40rem] rounded-full bg-accent/15 blur-3xl" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link href="/login" className="rounded-lg px-3 py-2 text-ink-soft hover:bg-surface-2 hover:text-ink">
            Log in
          </Link>
          <Link href="/signup" className="rounded-lg bg-ink px-3.5 py-2 text-canvas hover:opacity-90">
            Get started
          </Link>
        </nav>
      </header>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <section className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden />
              Streaming drafts with Google Gemini
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
              Write the first draft <span className="text-accent">in seconds,</span> not hours.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
              Quill is an AI content studio. Describe what you need, ground it in your own notes, and keep every draft in a private library.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink shadow-sm hover:opacity-90">
                Start writing free
              </Link>
              <Link href="/studio" className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold hover:bg-surface-2">
                Open the studio
              </Link>
            </div>
          </div>

          <figure aria-label="Example of a draft streaming in" className="rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <span className="text-sm font-semibold">
                Draft <span className="ml-2 inline-block size-2 animate-pulse rounded-full bg-accent align-middle" aria-hidden />
              </span>
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">Blog post · Bold</span>
            </div>
            <div className="space-y-3 px-6 py-6 text-[15px] leading-relaxed text-ink-soft">
              <p className="font-display text-2xl font-semibold text-ink">Ship weekly, win early</p>
              <p>
                Small teams don&apos;t lose to big ones on talent. They lose on <em>tempo</em>.
              </p>
              <p className="font-display text-lg font-semibold text-ink">Why a weekly cadence works</p>
              <p>
                A fixed rhythm turns shipping into a habit, not an event…
                <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-accent" aria-hidden />
              </p>
            </div>
          </figure>
        </section>

        <section aria-labelledby="formats-heading" className="border-t border-line py-12">
          <h2 id="formats-heading" className="text-sm font-semibold text-muted">
            Templates included
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {(Object.keys(FORMATS) as FormatId[]).map((id) => (
              <li key={id} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm">
                {FORMATS[id].label}
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Features" className="grid gap-4 pb-20 md:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <div key={feature.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="relative border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted sm:px-6">
          <p>Quill · Zynvex Full Stack internship, Week 4</p>
          <p>Next.js · Supabase · Vercel AI SDK · Gemini</p>
        </div>
      </footer>
    </div>
  );
}
