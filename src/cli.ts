import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { hashJsonl, hashPrompt, type HashRecord } from "./hash.ts";

const USAGE = `Usage: phash [--jsonl] [--no-collapse] <file...>

Hash prompt bodies after variable and whitespace normalization.
Use - to read standard input. Files ending in .jsonl are parsed as JSON Lines.`;

function fail(message: string, code = 2): never {
  console.error(`phash: ${message}`);
  process.exit(code);
}

function parseOptions(argv: string[]) {
  try {
    return parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        jsonl: { type: "boolean", default: false },
        "no-collapse": { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (error) {
    fail(error instanceof Error ? error.message : "invalid arguments");
  }
}

function readSource(path: string): string {
  try {
    return path === "-" ? readFileSync(0, "utf8") : readFileSync(path, "utf8");
  } catch (error) {
    fail(error instanceof Error ? error.message : `cannot read ${path}`);
  }
}

function hashFile(path: string, source: string, jsonl: boolean, noCollapse: boolean): HashRecord[] {
  const options = { collapseWhitespace: !noCollapse };
  if (jsonl || path.endsWith(".jsonl")) {
    try {
      return hashJsonl(source, path === "-" ? "stdin" : path, options);
    } catch (error) {
      fail(error instanceof Error ? error.message : "invalid JSONL", 3);
    }
  }
  const result = hashPrompt(source, options);
  return [{
    id: path === "-" ? "stdin" : basename(path),
    hash: result.hash,
    variables: result.variables,
    bytes: result.bytes,
  }];
}

function main(argv: string[]): number {
  const parsed = parseOptions(argv);
  if (parsed.values.help) {
    console.log(USAGE);
    return 0;
  }
  if (parsed.positionals.length === 0) {
    console.error(USAGE);
    return 2;
  }

  const jsonl = Boolean(parsed.values.jsonl);
  const noCollapse = Boolean(parsed.values["no-collapse"]);
  const output: HashRecord[] = [];
  for (const path of parsed.positionals) {
    const source = readSource(path);
    output.push(...hashFile(path, source, jsonl, noCollapse));
  }
  for (const record of output) {
    console.log(JSON.stringify(record));
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
