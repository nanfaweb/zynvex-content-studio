import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPrompt, FORMATS } from "./templates";

describe("buildPrompt", () => {
  it("combines format, tone and length into instructions", () => {
    const { instructions, prompt } = buildPrompt({ format: "blog-post", tone: "friendly", length: "short", brief: "Shipping weekly" });
    assert.match(instructions, /blog post/i);
    assert.match(instructions, /warm, friendly/);
    assert.match(instructions, /150 words/);
    assert.equal(prompt, "Brief:\nShipping weekly");
  });

  it("skips the word target for SEO meta", () => {
    const { instructions } = buildPrompt({ format: "seo-meta", tone: "bold", length: "long", brief: "x" });
    assert.doesNotMatch(instructions, /Aim for about/);
  });

  it("adds uploaded reference material as the source of truth", () => {
    const { prompt } = buildPrompt({
      format: "product-description",
      tone: "professional",
      length: "medium",
      brief: "Lamp copy",
      context: { name: "specs.md", text: "Brightness: 800 lumens" },
    });
    assert.match(prompt, /specs\.md/);
    assert.match(prompt, /800 lumens/);
  });

  it("has a placeholder and instructions for every format", () => {
    for (const format of Object.values(FORMATS)) {
      assert.ok(format.placeholder.length > 10);
      assert.ok(format.instructions.length > 40);
    }
  });
});
