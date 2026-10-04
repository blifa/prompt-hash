# prompt-hash

Stable content hashes for prompt bodies. Normalization replaces template
variables with a single sentinel, normalizes line endings and whitespace, then
emits one JSON object per input record. This keeps hashes stable when variable
names or their values change.

## Quick start

```sh
node --experimental-strip-types src/cli.ts prompts/*.md
cat samples/nginx-prompts.jsonl | node --experimental-strip-types src/cli.ts --jsonl -
```

## Flags

| Flag | Default | Meaning |
| --- | --- | --- |
| `--jsonl` | off | Treat each input file as JSON Lines; one `body` or `prompt` field per line. |
| `--no-collapse` | off | Preserve repeated spaces and blank lines during normalization. |
| `--help` | off | Print usage and exit 0. |

Positional arguments are files; `-` reads standard input. `.jsonl` files are
parsed as JSON Lines automatically. Without `--jsonl`, each file is hashed as a
single prompt body.

Exit codes: `0` success, `2` argument or input error, `3` malformed JSONL.

## Input and output

For JSON Lines, one record per line:

```json
{"id":"nginx-404","body":"Summarize ${status} errors for ${service} in %window%"}
{"id":"nginx-5xx","prompt":"List upstream failures from %window%"}
```

Output is JSON Lines on stdout:

```json
{"id":"nginx-404","hash":"sha256:...","variables":["service","status","window"],"bytes":62}
```

The hash covers the normalized body only. IDs, variable names, and source paths
do not affect the digest.

## Tests

```sh
npm test
npm run check
```

Tests use `node:test` and cover normalization, JSONL parsing, and error paths.
