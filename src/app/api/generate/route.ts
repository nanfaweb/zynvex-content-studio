import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { geminiModel } from "@/lib/ai";
import { getUser } from "@/lib/supabase/server";

// Streaming responses can take a while on long drafts.
export const maxDuration = 60;

const requestSchema = z.object({
  prompt: z.string().trim().min(3, "Describe what you want to write").max(4000),
});

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in to generate content" }, { status: 401 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
  }

  const result = streamText({
    model: geminiModel(),
    instructions: "You are a skilled content writer. Write clear, specific, well-structured Markdown. No preamble.",
    prompt: parsed.data.prompt,
    onError({ error }) {
      console.error("[generate] stream error", error);
    },
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
