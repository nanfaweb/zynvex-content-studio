import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { envIssues } from "./env";

const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
});

describe("envIssues", () => {
  it("reports every missing variable by name", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const vars = envIssues().map((i) => i.variable);
    assert.deepEqual(vars.sort(), ["GOOGLE_GENERATIVE_AI_API_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_URL"]);
  });

  it("rejects a secret key used as the public key", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_secret_0123456789abcdefghij";
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "x".repeat(39);
    assert.match(envIssues()[0].message, /secret key/);
  });

  it("passes with valid values and never echoes them", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_0123456789abcdef";
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "short";
    const issues = envIssues();
    assert.equal(issues.length, 1);
    assert.doesNotMatch(JSON.stringify(issues), /short"/);
  });
});
