import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url("NEXT_PUBLIC_SUPABASE_URL must be the project URL, e.g. https://abc.supabase.co"),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(20, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing")
    .refine((key) => !key.startsWith("sb_secret_"), "Never expose a secret key as NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
});

const serverSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(20, "GOOGLE_GENERATIVE_AI_API_KEY is missing"),
  GEMINI_MODEL: z.string().optional(),
});

export type EnvIssue = { variable: string; message: string };

function issues(error: z.ZodError): EnvIssue[] {
  return error.issues.map((issue) => ({ variable: String(issue.path[0]), message: issue.message }));
}

/** Public values are inlined at build time, so they must be read by their full names. */
export function checkPublicEnv() {
  return publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

export function checkServerEnv() {
  return serverSchema.safeParse({
    GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
  });
}

/** Every configuration problem at once, without ever returning a secret value. */
export function envIssues(): EnvIssue[] {
  const pub = checkPublicEnv();
  const server = checkServerEnv();
  return [...(pub.success ? [] : issues(pub.error)), ...(server.success ? [] : issues(server.error))];
}

export function publicEnv() {
  const result = checkPublicEnv();
  if (!result.success) {
    throw new Error(`Invalid public environment: ${issues(result.error).map((i) => i.message).join("; ")}`);
  }
  return result.data;
}
