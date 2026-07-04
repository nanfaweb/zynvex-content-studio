import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { excerpt, titleFrom, toGeneration } from "./generations";

describe("titleFrom", () => {
  it("uses the first markdown heading", () => {
    assert.equal(titleFrom("Intro line\n# Ship **weekly**, win early\n## Why", "brief"), "Ship weekly, win early");
  });

  it("uses a newsletter subject line", () => {
    assert.equal(titleFrom("**Subject:** June update: dark mode\nHi all", "brief"), "June update: dark mode");
  });

  it("falls back to the first line of the brief", () => {
    assert.equal(titleFrom("1/ A thread about lamps", "\n  Five lessons from shipping\nmore"), "Five lessons from shipping");
  });

  it("clips long titles", () => {
    const title = titleFrom(`# ${"word ".repeat(60)}`, "b");
    assert.ok(title.length <= 120);
    assert.ok(title.endsWith("…"));
  });
});

describe("excerpt", () => {
  it("skips headings and strips markdown", () => {
    assert.equal(excerpt("# Title\nSome **bold** and [a link](https://x.y).\n## Next\n- item"), "Some bold and a link. - item");
  });

  it("clips to the requested length", () => {
    assert.equal(excerpt("abcdefghij", 5), "abcd…");
  });
});

describe("toGeneration", () => {
  it("maps snake_case columns and guards unknown formats", () => {
    const g = toGeneration({
      id: "1",
      title: "T",
      format: "poem",
      tone: "bold",
      brief: "b",
      content: "c",
      context_file: null,
      created_at: "2026-07-04T10:00:00Z",
    });
    assert.equal(g.format, "blog-post");
    assert.equal(g.createdAt, "2026-07-04T10:00:00Z");
    assert.equal(g.contextFile, null);
  });
});
