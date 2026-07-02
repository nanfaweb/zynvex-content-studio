import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { geminiModel } from "@/lib/ai";
import { getUser } from "@/lib/supabase/server";
import { buildPrompt, FORMATS, LENGTHS, TONES } from "@/lib/templates";

// Streaming responses can take a while on long drafts.
export const maxDuration = 60;

const keys = <T extends object>(obj: T) => Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]];

const requestSchema = z.object({
  // useCompletion sends the brief as `prompt`.
  prompt: z.string().trim().min(3, "Describe what you want to write").max(4000, "Keep the brief under 4000 characters"),
  format: z.enum(keys(FORMATS)).default("blog-post"),
  tone: z.enum(keys(TONES)).default("professional"),
  length: z.enum(keys(LENGTHS)).default("medium"),
});

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in to generate content" }, { status: 401 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
  }

  const { prompt: brief, format, tone, length } = parsed.data;
  const { instructions, prompt } = buildPrompt({ format, tone, length, brief });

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
