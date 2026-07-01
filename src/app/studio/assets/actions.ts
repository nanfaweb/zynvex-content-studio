"use server";

import { revalidatePath } from "next/cache";
import { ASSET_BUCKET } from "@/lib/assets";
import { createClient, getUser } from "@/lib/supabase/server";

export async function deleteAsset(formData: FormData) {
  const user = await getUser();
  if (!user) throw new Error("Sign in again to manage files");
  const path = String(formData.get("path") ?? "");
  // Storage policies enforce this too; checking here gives a clear error.
  if (!path.startsWith(`${user.id}/`)) throw new Error("That file isn't yours");

  const supabase = await createClient();
  const { error } = await supabase.storage.from(ASSET_BUCKET).remove([path]);
  if (error) throw new Error(`Couldn't delete the file: ${error.message}`);
  revalidatePath("/studio/assets");
}
