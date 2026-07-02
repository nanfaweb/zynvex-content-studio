"use client";

import { useCompletion } from "@ai-sdk/react";
import { useState } from "react";
import { Markdown } from "@/components/markdown";
import { FORMATS, LENGTHS, TONES, type FormatId, type LengthId, type ToneId } from "@/lib/templates";

export function Writer() {
  const [format, setFormat] = useState<FormatId>("blog-post");
  const [tone, setTone] = useState<ToneId>("professional");
  const [length, setLength] = useState<LengthId>("medium");
  const [copied, setCopied] = useState(false);

  const { completion, input, setInput, complete, stop, isLoading, error } = useCompletion({
    api: "/api/generate",
    throttle: 40,
  });

  const run = () => {
    if (input.trim().length < 3 || isLoading) return;
    void complete(input, { body: { format, tone, length } });
  };

  async function copy() {
    await navigator.clipboard.writeText(completion);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
        className="space-y-5"
      >
        <fieldset>
          <legend className="text-sm font-semibold">Format</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(Object.keys(FORMATS) as FormatId[]).map((id) => (
              <label key={id} className="cursor-pointer">
                <input type="radio" name="format" value={id} checked={format === id} onChange={() => setFormat(id)} className="peer sr-only" />
                <span className="block h-full rounded-xl border border-line bg-surface p-3 transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                  <span className="block text-sm font-semibold">{FORMATS[id].label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{FORMATS[id].hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">
            Tone
            <select value={tone} onChange={(e) => setTone(e.target.value as ToneId)} className="mt-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-normal capitalize">
              {(Object.keys(TONES) as ToneId[]).map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Length
            <select
              value={length}
              disabled={format === "seo-meta"}
              onChange={(e) => setLength(e.target.value as LengthId)}
              className="mt-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-normal disabled:opacity-50"
            >
              {(Object.keys(LENGTHS) as LengthId[]).map((id) => (
                <option key={id} value={id}>
                  {LENGTHS[id].label} (~{LENGTHS[id].words} words)
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-semibold">
          Brief
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
            }}
            rows={6}
            maxLength={4000}
            placeholder={FORMATS[format].placeholder}
            className="mt-1.5 w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-3 text-sm font-normal leading-relaxed outline-none placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/25"
          />
        </label>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <button type="button" onClick={stop} className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-surface-2">
              Stop generating
            </button>
          ) : (
            <button
              type="submit"
              disabled={input.trim().length < 3}
              className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink shadow-sm hover:opacity-90 disabled:opacity-50"
            >
              {completion ? "Regenerate" : "Generate"}
            </button>
          )}
        </div>
        <p className="text-xs text-muted">Ctrl/⌘ + Enter to generate. Powered by Google Gemini.</p>
      </form>

      <section aria-label="Generated content" aria-busy={isLoading} className="min-h-[24rem] rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <p className="text-sm font-semibold">
            Draft
            {isLoading && <span className="ml-2 inline-block size-2 animate-pulse rounded-full bg-accent align-middle" aria-hidden />}
          </p>
          {completion && !isLoading && (
            <button type="button" onClick={copy} className="rounded-lg px-2.5 py-1 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-ink">
              {copied ? "Copied" : "Copy Markdown"}
            </button>
          )}
        </div>
        <div className="px-5 py-5 sm:px-7">
          {error ? (
            <div role="alert" className="rounded-xl bg-danger/10 p-4 text-sm text-danger">
              <p className="font-semibold">Generation failed</p>
              <p className="mt-1">{error.message || "The model didn't respond. Try again in a moment."}</p>
              <button type="button" onClick={run} className="mt-3 rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white">
                Retry
              </button>
            </div>
          ) : completion ? (
            <Markdown>{completion}</Markdown>
          ) : (
            <div className="grid h-72 place-items-center text-center">
              <div>
                <p className="font-display text-2xl text-ink">Your draft appears here</p>
                <p className="mt-2 text-sm text-muted">Pick a format, describe what you need, and watch it stream in.</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
