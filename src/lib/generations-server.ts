import "server-only";
import { z } from "zod";
import { GENERATION_COLUMNS, toGeneration, type Generation, type GenerationRow } from "@/lib/generations";
import { createClient } from "@/lib/supabase/server";

/** The user's saved drafts, newest first. RLS limits rows to the signed-in user; the filter lets Postgres use the index. */
export async function listGenerations(userId: string, limit = 50): Promise<Generation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("generations")
    .select(GENERATION_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Couldn't load your drafts: ${error.message}`);
  return (data as GenerationRow[]).map(toGeneration);
}

export async function getGeneration(userId: string, id: string): Promise<Generation | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("generations")
    .select(GENERATION_COLUMNS)
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Couldn't load that draft: ${error.message}`);
  return data ? toGeneration(data as GenerationRow) : null;
}
