import "server-only";
import { ASSET_BUCKET, ASSET_TYPES, displayName, type TextAsset } from "@/lib/assets";
import { createClient } from "@/lib/supabase/server";

export type Asset = {
  path: string;
  name: string;
  size: number;
  contentType: string;
  kind: "image" | "pdf" | "text";
  createdAt: string;
  /** Short-lived signed URL; the bucket itself is private. */
  url: string | null;
};

const SIGNED_URL_SECONDS = 60 * 60;

export async function listAssets(userId: string): Promise<Asset[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(ASSET_BUCKET)
    .list(userId, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw new Error(`Couldn't list your files: ${error.message}`);

  const files = (data ?? []).filter((f) => f.id !== null);
  if (files.length === 0) return [];

  const paths = files.map((f) => `${userId}/${f.name}`);
  const { data: signed } = await supabase.storage.from(ASSET_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
  const urlFor = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return files.map((file, i) => {
    const contentType = (file.metadata?.mimetype as string | undefined) ?? "application/octet-stream";
    return {
      path: paths[i],
      name: displayName(paths[i]),
      size: (file.metadata?.size as number | undefined) ?? 0,
      contentType,
      kind: ASSET_TYPES[contentType]?.kind ?? "text",
      createdAt: file.created_at ?? "",
      url: urlFor.get(paths[i]) ?? null,
    };
  });
}

/** The user's .txt and .md files, for picking reference material in the writer. */
export async function listTextAssets(userId: string): Promise<TextAsset[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(ASSET_BUCKET)
    .list(userId, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  if (error) return [];
  return (data ?? [])
    .filter((f) => f.id !== null && ASSET_TYPES[(f.metadata?.mimetype as string | undefined) ?? ""]?.kind === "text")
    .map((f) => {
      const path = `${userId}/${f.name}`;
      return { path, name: displayName(path) };
    });
}

/** Text content of a user's .txt/.md file, trimmed to a size that fits in a prompt. */
export async function readTextAsset(userId: string, path: string, maxChars = 12_000): Promise<string> {
  if (!path.startsWith(`${userId}/`) || path.includes("..")) throw new Error("That file isn't yours");
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(ASSET_BUCKET).download(path);
  if (error || !data) throw new Error("Couldn't read that file");
  const text = await data.text();
  return text.length > maxChars ? `${text.slice(0, maxChars)}\n…[truncated]` : text;
}
