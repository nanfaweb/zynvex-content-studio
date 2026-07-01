import { deleteAsset } from "@/app/studio/assets/actions";
import { ASSET_TYPES, formatBytes } from "@/lib/assets";
import type { Asset } from "@/lib/assets-server";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function KindIcon({ kind }: { kind: Asset["kind"] }) {
  return (
    <div className="grid size-full place-items-center bg-surface-2">
      <span className="rounded-md bg-accent-soft px-2 py-1 font-mono text-xs font-semibold uppercase text-accent">
        {kind === "pdf" ? "PDF" : "TXT"}
      </span>
    </div>
  );
}

export function AssetGrid({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) {
    return <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-sm text-muted">No files yet. Upload a brief, notes or images to get started.</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {assets.map((asset) => (
        <li key={asset.path} className="group overflow-hidden rounded-2xl border border-line bg-surface">
          <a href={asset.url ?? "#"} target="_blank" rel="noreferrer" className="block aspect-[4/3] overflow-hidden" aria-label={`Open ${asset.name}`}>
            {asset.kind === "image" && asset.url ? (
              // Signed URLs expire, so skip the image optimizer's cache.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset.url} alt="" className="size-full object-cover transition-transform group-hover:scale-105" />
            ) : (
              <KindIcon kind={asset.kind} />
            )}
          </a>
          <div className="flex items-start gap-2 p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={asset.name}>
                {asset.name}
              </p>
              <p className="text-xs text-muted">
                {ASSET_TYPES[asset.contentType]?.label ?? "File"} · {formatBytes(asset.size)}
                {asset.createdAt && ` · ${dateFormat.format(new Date(asset.createdAt))}`}
              </p>
            </div>
            <form action={deleteAsset}>
              <input type="hidden" name="path" value={asset.path} />
              <button
                type="submit"
                aria-label={`Delete ${asset.name}`}
                className="grid size-7 place-items-center rounded-lg text-muted opacity-70 hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
              >
                <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
