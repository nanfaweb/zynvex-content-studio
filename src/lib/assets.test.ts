import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assetPath, contentTypeFor, displayName, MAX_ASSET_BYTES, validateAsset } from "./assets";

describe("assets", () => {
  it("builds per-user paths with safe file names", () => {
    assert.equal(assetPath("u1", "My Brief (final).md", 42), "u1/42-My-Brief-final-.md");
    // Slashes can't escape the user's folder: the name is always a single path segment.
    const traversal = assetPath("u1", "../../etc/passwd", 1);
    assert.equal(traversal.split("/").length, 2);
    assert.ok(traversal.startsWith("u1/1-"));
  });

  it("recovers the display name", () => {
    assert.equal(displayName("u1/1719811111111-notes.md"), "notes.md");
  });

  it("detects markdown by extension", () => {
    assert.equal(contentTypeFor({ name: "a.md", type: "" }), "text/markdown");
    assert.equal(contentTypeFor({ name: "a.png", type: "image/png" }), "image/png");
  });

  it("validates type and size", () => {
    assert.equal(validateAsset({ name: "a.png", type: "image/png", size: 10 }), null);
    assert.match(validateAsset({ name: "a.exe", type: "application/x-msdownload", size: 10 })!, /only images/);
    assert.match(validateAsset({ name: "a.png", type: "image/png", size: MAX_ASSET_BYTES + 1 })!, /5 MB/);
    assert.match(validateAsset({ name: "a.txt", type: "text/plain", size: 0 })!, /empty/);
  });
});
