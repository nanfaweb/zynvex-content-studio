import { Writer } from "@/components/writer";

export default function StudioPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-semibold">Write</h1>
      <p className="mt-1 text-sm text-muted">Pick a format, describe what you need, and save the drafts you like.</p>
      <div className="mt-6">
        <Writer />
      </div>
    </main>
  );
}
