import { createHash } from "node:crypto";
import { normalizePrompt, type NormalizeOptions } from "./normalize.ts";

export interface PromptHash {
  hash: string;
  normalized: string;
  variables: string[];
  bytes: number;
}

export interface HashRecord {
  id: string;
  hash: string;
  variables: string[];
  bytes: number;
}

export function hashPrompt(input: string, options: NormalizeOptions = {}): PromptHash {
  const { text, variables } = normalizePrompt(input, options);
  const digest = createHash("sha256").update(text, "utf8").digest("hex");
  return {
    hash: `sha256:${digest}`,
    normalized: text,
    variables,
    bytes: Buffer.byteLength(text, "utf8"),
  };
}

function readBody(value: Record<string, unknown>, where: string): string {
  if (typeof value.body === "string") return value.body;
  if (typeof value.prompt === "string") return value.prompt;
  throw new Error(`${where}: record needs a string body or prompt`);
}

export function hashJsonl(text: string, source: string, options: NormalizeOptions = {}): HashRecord[] {
  const records: HashRecord[] = [];
  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (line === "") continue;

    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch {
      throw new Error(`${source}:${index + 1}: invalid JSON`);
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new Error(`${source}:${index + 1}: expected an object`);
    }

    const value = parsed as Record<string, unknown>;
    const body = readBody(value, `${source}:${index + 1}`);
    const id = typeof value.id === "string" ? value.id : `${source}:${index + 1}`;
    const result = hashPrompt(body, options);
    records.push({ id, hash: result.hash, variables: result.variables, bytes: result.bytes });
  }

  return records;
}
