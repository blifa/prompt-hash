const VARIABLE_PATTERNS = [
  /\$\{\s*([A-Za-z_][A-Za-z0-9_.-]*)\s*\}/g,
  /%([A-Za-z_][A-Za-z0-9_.-]*)%/g,
];

export interface NormalizeOptions {
  collapseWhitespace?: boolean;
  stripTrailing?: boolean;
}

export interface NormalizeResult {
  text: string;
  variables: string[];
}

export function normalizePrompt(input: string, options: NormalizeOptions = {}): NormalizeResult {
  let text = input.replace(/\r\n?/g, "\n");
  const variables = new Set<string>();

  for (const pattern of VARIABLE_PATTERNS) {
    text = text.replace(pattern, (_match: string, name: string) => {
      variables.add(name);
      return "__VAR__";
    });
  }

  if (options.collapseWhitespace !== false) {
    text = text.replace(/[ \t]+/g, " ");
    text = text.replace(/ *\n */g, "\n");
    text = text.replace(/\n{3,}/g, "\n\n");
  }

  if (options.stripTrailing !== false) {
    text = text
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trim();
  }

  return { text, variables: [...variables].sort() };
}
