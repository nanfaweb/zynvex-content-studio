import "server-only";
import { google } from "@ai-sdk/google";

/** Override with GEMINI_MODEL to try another Gemini model without a code change. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export function geminiModel() {
  return google(GEMINI_MODEL);
}
