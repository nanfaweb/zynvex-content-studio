"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent } from "react";
import { ACCEPT, ASSET_BUCKET, assetPath, contentTypeFor, validateAsset } from "@/lib/assets";
import { createClient } from "@/lib/supabase/client";

type Upload = { name: string; status: "uploading" | "done" | "error"; message?: string };

/** Uploads straight from the browser to Supabase Storage; the bucket's policies scope it to the user. */
export function AssetUploader({ userId }: { userId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    const supabase = createClient();
    setUploads(list.map((f) => ({ name: f.name, status: "uploading" })));

    const results = await Promise.all(
      list.map(async (file): Promise<Upload> => {
        const problem = validateAsset(file);
        if (problem) return { name: file.name, status: "error", message: problem };
        const { error } = await supabase.storage
          .from(ASSET_BUCKET)
          .upload(assetPath(userId, file.name), file, { contentType: contentTypeFor(file), upsert: false });
        return error ? { name: file.name, status: "error", message: error.message } : { name: file.name, status: "done" };
      }),
    );
    setUploads(results);
    if (results.some((r) => r.status === "done")) router.refresh();
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    void upload(event.dataTransfer.files);
  }

  const busy = uploads.some((u) => u.status === "uploading");

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? "border-accent bg-accent-soft" : "border-line bg-surface"
        }`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-8 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="mt-3 font-medium">Drop files here, or</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="mt-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-canvas hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Uploading…" : "Choose files"}
        </button>
        <p className="mt-3 text-xs text-muted">Images, PDFs, .txt or .md, up to 5 MB each. Text files can be used as AI context.</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) void upload(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {uploads.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm" aria-live="polite">
          {uploads.map((u, i) => (
            <li key={`${u.name}-${i}`} className="flex items-center gap-2">
              <span
                aria-hidden
                className={`size-2 rounded-full ${u.status === "uploading" ? "animate-pulse bg-amber-500" : u.status === "done" ? "bg-success" : "bg-danger"}`}
              />
              <span className="truncate">{u.name}</span>
              <span className={`ml-auto shrink-0 text-xs ${u.status === "error" ? "text-danger" : "text-muted"}`}>
                {u.status === "uploading" ? "Uploading" : u.status === "done" ? "Uploaded" : u.message}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
