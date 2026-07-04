export const ASSET_BUCKET = "assets";
export const MAX_ASSET_BYTES = 5 * 1024 * 1024;

export const ASSET_TYPES: Record<string, { label: string; kind: "image" | "pdf" | "text" }> = {
  "image/png": { label: "PNG", kind: "image" },
  "image/jpeg": { label: "JPEG", kind: "image" },
  "image/webp": { label: "WebP", kind: "image" },
  "image/gif": { label: "GIF", kind: "image" },
  "application/pdf": { label: "PDF", kind: "pdf" },
  "text/plain": { label: "Text", kind: "text" },
  "text/markdown": { label: "Markdown", kind: "text" },
};

/** A .txt or .md file the writer can use as reference material. */
export type TextAsset = { path: string; name: string };

export const ACCEPT = [...Object.keys(ASSET_TYPES), ".md", ".txt"].join(",");

/** Browsers often report .md files as "" or "text/x-markdown"; normalise by extension. */
export function contentTypeFor(file: { name: string; type: string }): string {
  if (ASSET_TYPES[file.type]) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "md" || ext === "markdown") return "text/markdown";
  if (ext === "txt") return "text/plain";
  return file.type;
}

export function validateAsset(file: { name: string; type: string; size: number }): string | null {
  if (!ASSET_TYPES[contentTypeFor(file)]) return `${file.name}: only images, PDFs, .txt and .md files are allowed.`;
  if (file.size > MAX_ASSET_BYTES) return `${file.name}: files must be 5 MB or smaller.`;
  if (file.size === 0) return `${file.name}: the file is empty.`;
  return null;
}

/** "<user id>/<timestamp>-<safe name>" so storage policies can scope by folder. */
export function assetPath(userId: string, fileName: string, now = Date.now()): string {
  const safe = fileName
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(-80);
  return `${userId}/${now}-${safe || "file"}`;
}

/** Strips the folder and timestamp back off for display. */
export function displayName(path: string): string {
  return path.split("/").pop()!.replace(/^\d+-/, "");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
