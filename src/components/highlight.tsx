import type { ReactNode } from "react";

// Same colors as the docs and the VS Code extension.
const KEYWORDS = new Set(["fn", "let", "var", "if", "else", "for", "in", "to", "while", "break", "continue",
  "return", "struct", "import", "as", "pub", "catch", "and", "or", "error"]);
const CONSTANTS = new Set(["true", "false", "none"]);
const TYPES = new Set(["int", "bool", "str"]);

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let plain = "";
  let i = 0;
  const flush = () => {
    if (plain) out.push(plain);
    plain = "";
  };
  const push = (kind: string, text: string) => {
    flush();
    out.push(<span key={out.length} className={`tk-${kind}`}>{text}</span>);
  };
  while (i < code.length) {
    const rest = code.slice(i);
    let match: RegExpMatchArray | null;
    let length = 1;
    if ((match = rest.match(/^\/\/[^\n]*/))) {
      push("comment", match[0]);
      length = match[0].length;
    } else if (rest[0] === '"') {
      let j = 1;
      while (j < rest.length && rest[j] !== '"' && rest[j] !== "\n") j += rest[j] === "\\" ? 2 : 1;
      push("str", rest.slice(0, j + 1));
      length = j + 1;
    } else if ((match = rest.match(/^\d+/))) {
      push("num", match[0]);
      length = match[0].length;
    } else if ((match = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))) {
      const word = match[0];
      if (KEYWORDS.has(word)) push("key", word);
      else if (CONSTANTS.has(word)) push("num", word);
      else if (TYPES.has(word) || /^[A-Z]/.test(word)) push("type", word);
      else if (rest.slice(word.length).startsWith("(")) push("fn", word);
      else plain += word;
      length = word.length;
    } else {
      plain += rest[0];
    }
    i += length;
  }
  flush();
  return out;
}
