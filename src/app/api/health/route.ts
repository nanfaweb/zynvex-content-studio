import { generateText } from "ai";
import { connection } from "next/server";
import { GEMINI_MODEL, geminiModel } from "@/lib/ai";
import { envIssues } from "@/lib/env";

type Check = { ok: boolean; ms: number; detail?: string };

async function timed(fn: () => Promise<string | void>): Promise<Check> {
  const start = performance.now();
  try {
    const detail = await fn();
    return { ok: true, ms: Math.round(performance.now() - start), ...(detail && { detail }) };
  } catch (error) {
    return { ok: false, ms: Math.round(performance.now() - start), detail: error instanceof Error ? error.message : "failed" };
  }
}

async function ping(url: string, apikey: string) {
  const response = await fetch(url, { headers: { apikey }, signal: AbortSignal.timeout(5000), cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

/**
 * GET /api/health: configuration, Supabase Auth/Postgres/Storage reachability.
 * GET /api/health?deep=1 also makes one tiny Gemini call (uses quota, so off by default).
 */
export async function GET(request: Request) {
  await connection();
  const deep = new URL(request.url).searchParams.get("deep") === "1";
  const problems = envIssues();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  const configured = !problems.some((p) => p.variable.startsWith("NEXT_PUBLIC_"));

  const [auth, database, storage, ai] = await Promise.all([
    configured ? timed(() => ping(`${url}/auth/v1/health`, key)) : Promise.resolve({ ok: false, ms: 0, detail: "not configured" }),
    // A real query: publishable keys can't read the schema root, and RLS returns [] to anonymous callers.
    configured ? timed(() => ping(`${url}/rest/v1/generations?select=id&limit=1`, key)) : Promise.resolve({ ok: false, ms: 0, detail: "not configured" }),
    configured ? timed(() => ping(`${url}/storage/v1/version`, key)) : Promise.resolve({ ok: false, ms: 0, detail: "not configured" }),
    deep
      ? timed(async () => {
          const { text } = await generateText({ model: geminiModel(), prompt: "Reply with the single word: ok" });
          return `${GEMINI_MODEL}: ${text.trim().slice(0, 20)}`;
        })
      : Promise.resolve<Check>({
          ok: !problems.some((p) => p.variable === "GOOGLE_GENERATIVE_AI_API_KEY"),
          ms: 0,
          detail: `${GEMINI_MODEL} (key present; add ?deep=1 to call the model)`,
        }),
  ]);

  const checks = { env: { ok: problems.length === 0, ms: 0, ...(problems.length && { detail: problems.map((p) => p.variable).join(", ") }) }, auth, database, storage, ai };
  const ok = Object.values(checks).every((c) => c.ok);

  return Response.json(
    { status: ok ? "ok" : "degraded", checkedAt: new Date().toISOString(), checks },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
