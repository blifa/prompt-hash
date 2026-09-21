import test from "node:test";
import assert from "node:assert/strict";
import { normalizePrompt } from "../src/normalize.ts";

test("normalizes line endings and template variables", () => {
  const input = "Summarize ${status} for ${service} in %window%\r\nRetry ${status}";
  const result = normalizePrompt(input);
  assert.equal(result.text, "Summarize __VAR__ for __VAR__ in __VAR__\nRetry __VAR__");
  assert.deepEqual(result.variables, ["service", "status", "window"]);
});

test("collapses whitespace and blank lines", () => {
  const result = normalizePrompt("  one   two \n\n\n three  ");
  assert.equal(result.text, "one two\n\nthree");
});

test("can preserve whitespace when requested", () => {
  const result = normalizePrompt("  one   two \n", { collapseWhitespace: false, stripTrailing: false });
  assert.equal(result.text, "  one   two \n");
});
