import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { geminiModel } from "@/lib/ai";
import { displayName } from "@/lib/assets";
import { readTextAsset } from "@/lib/assets-server";
import { getUser } from "@/lib/supabase/server";
import { buildPrompt, FORMAT_IDS, LENGTH_IDS, TONE_IDS } from "@/lib/templates";

// Streaming responses can take a while on long drafts.
export const maxDuration = 60;

const requestSchema = z.object({
  // useCompletion sends the brief as `prompt`.
  prompt: z.string().trim().min(3, "Describe what you want to write").max(4000, "Keep the brief under 4000 characters"),
  format: z.enum(FORMAT_IDS).default("blog-post"),
  tone: z.enum(TONE_IDS).default("professional"),
  length: z.enum(LENGTH_IDS).default("medium"),
  // Optional .txt/.md file from the user's assets to ground the draft in.
  contextPath: z.string().max(300).nullish(),
});

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in to generate content" }, { status: 401 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
  }

  const { prompt: brief, format, tone, length, contextPath } = parsed.data;

  let context = null;
  if (contextPath) {
    try {
      context = { name: displayName(contextPath), text: await readTextAsset(user.id, contextPath) };
    } catch {
      return Response.json({ error: "Couldn't read that reference file. Pick another or upload it again." }, { status: 422 });
    }
  }

  const { instructions, prompt } = buildPrompt({ format, tone, length, brief, context });

  const result = streamText({
    model: geminiModel(),
    instructions,
    prompt,
    onError({ error }) {
      console.error("[generate] stream error", error);
    },
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
