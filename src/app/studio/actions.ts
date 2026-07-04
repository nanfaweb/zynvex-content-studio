"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_CONTENT_CHARS, titleFrom } from "@/lib/generations";
import { createClient, getUser } from "@/lib/supabase/server";
import { FORMAT_IDS, TONE_IDS } from "@/lib/templates";

const saveSchema = z.object({
  format: z.enum(FORMAT_IDS),
  tone: z.enum(TONE_IDS),
  brief: z.string().trim().min(3).max(4000),
  content: z.string().trim().min(1, "There's nothing to save yet").max(MAX_CONTENT_CHARS, "This draft is too long to save"),
  contextFile: z.string().max(200).nullish(),
});

export type SaveInput = z.input<typeof saveSchema>;
export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

export async function saveGeneration(input: SaveInput): Promise<SaveResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Your session expired. Sign in again to save." };

  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { format, tone, brief, content, contextFile } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("generations")
    .insert({ user_id: user.id, title: titleFrom(content, brief), format, tone, brief, content, context_file: contextFile ?? null })
    .select("id")
    .single();
  if (error) return { ok: false, error: "Couldn't save the draft. Try again." };

  revalidatePath("/studio/history");
  return { ok: true, id: data.id as string };
}

export async function deleteGeneration(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/studio/history");
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Unknown draft");

  const supabase = await createClient();
  const { error } = await supabase.from("generations").delete().eq("user_id", user.id).eq("id", id.data);
  if (error) throw new Error(`Couldn't delete the draft: ${error.message}`);

  revalidatePath("/studio/history");
  redirect("/studio/history");
}
