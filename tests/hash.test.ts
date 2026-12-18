import test from "node:test";
import assert from "node:assert/strict";
import { hashJsonl, hashPrompt } from "../src/hash.ts";

test("hash is stable across variable names", () => {
  const first = hashPrompt("Summarize ${status} for ${service}");
  const second = hashPrompt("Summarize ${code} for ${target}");
  assert.equal(first.hash, second.hash);
  assert.deepEqual(first.variables, ["service", "status"]);
  assert.deepEqual(second.variables, ["code", "target"]);
});

test("hash changes with body text", () => {
  assert.notEqual(hashPrompt("alpha").hash, hashPrompt("beta").hash);
});

test("jsonl parsing uses ids and default source ids", () => {
  const input = [
    '{"id":"a","body":"one ${x}"}',
    '{"prompt":"two"}',
    "",
  ].join("\n");
  const records = hashJsonl(input, "prompts.jsonl");
  assert.equal(records.length, 2);
  assert.equal(records[0].id, "a");
  assert.equal(records[1].id, "prompts.jsonl:2");
});

test("empty jsonl returns no records", () => {
  assert.deepEqual(hashJsonl("\n\n", "empty.jsonl"), []);
});

test("jsonl reports malformed lines", () => {
  assert.throws(() => hashJsonl("{bad", "prompts.jsonl"), /prompts\.jsonl:1: invalid JSON/);
});
