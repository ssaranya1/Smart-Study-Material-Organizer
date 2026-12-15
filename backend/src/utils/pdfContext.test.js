import test from "node:test";
import assert from "node:assert/strict";
import { selectRelevantText } from "./pdfContext.js";

test("selectRelevantText prefers passages matching the question", () => {
  const opening = `Opening section. ${"unrelatedmaterial ".repeat(500)}`;
  const relevant = "Binary search tree deletion replaces a node with its inorder successor.";
  const ending = `${"unrelatedmaterial ".repeat(100)}Ending section.`;
  const text = `${opening} ${relevant} ${ending}`;

  const result = selectRelevantText(text, "How does binary search tree deletion work?");

  assert.match(result, /inorder successor/);
  assert.doesNotMatch(result, /Opening section/);
  assert.ok(result.length <= 10000);
});

test("selectRelevantText returns short documents without truncating them", () => {
  const text = "A short passage about database normalization.";

  assert.equal(selectRelevantText(text, "normalization"), text);
});
