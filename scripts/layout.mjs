// What the docs and the package pages share: the navbar, the <head> tags, code highlighting
// and turning HTML into a short description.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const SITE = "https://jabu.vinipires.dev";

export const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Jabu highlighting, with the same colors as the code on the home page and the VS Code extension.
const KEYWORDS = new Set(["fn", "let", "var", "if", "else", "for", "in", "to", "while", "break", "continue",
  "return", "struct", "import", "as", "pub", "extern", "catch", "and", "or", "error"]);
const CONSTANTS = new Set(["true", "false", "none"]);
const TYPES = new Set(["int", "bool", "str"]);

export function highlight(code) {
  let out = "";
  let i = 0;
  const take = (kind, text) => {
    out += kind ? `<span class="tk-${kind}">${escape(text)}</span>` : escape(text);
  };
  while (i < code.length) {
    const rest = code.slice(i);
    let match;
    if ((match = rest.match(/^\/\/[^\n]*/))) {
      take("comment", match[0]);
    } else if (rest[0] === '"') {
      let j = 1;
      while (j < rest.length && rest[j] !== '"' && rest[j] !== "\n") j += rest[j] === "\\" ? 2 : 1;
      take("str", rest.slice(0, j + 1));
      match = [rest.slice(0, j + 1)];
    } else if ((match = rest.match(/^\d+/))) {
      take("num", match[0]);
    } else if ((match = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))) {
      const word = match[0];
      const after = rest.slice(word.length);
      if (KEYWORDS.has(word)) take("key", word);
      else if (CONSTANTS.has(word)) take("num", word);
      else if (TYPES.has(word) || /^[A-Z]/.test(word)) take("type", word);
      else if (after.startsWith("(")) take("fn", word);
      else take(null, word);
    } else {
      match = [rest[0]];
      take(null, rest[0]);
    }
    i += match[0].length;
  }
  return out;
}

export const looksLikeJabu = (code) => /^\s*(fn |import |pub |struct |let |var )/m.test(code);

export function plainText(html, keepCode = false) {
  return html
    .replace(/<div class="docs-code-bar">[\s\S]*?<\/div>/g, " ")
    .replace(/<a class="docs-anchor"[^>]*>#<\/a>/g, "")
    .replace(/<pre[\s\S]*?<\/pre>/g, (code) => (keepCode ? code : " "))
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/* The description for search engines and link previews: the first real paragraphs, whole words,
   up to about 155 characters. Headings, code blocks and tables never go in. */
export function describe(html, limit = 155) {
  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)]
    .map((match) =>
      match[1]
        .replace(/<[^>]+>/g, "")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim())
    .filter((text) => text.length > 0 && !text.endsWith(":"));
  let text = "";
  for (const paragraph of paragraphs) {
    text = text ? `${text} ${paragraph}` : paragraph;
    if (text.length >= 60) break;
  }
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  const end = cut.lastIndexOf(" ");
  return `${(end > 60 ? cut.slice(0, end) : cut).replace(/[\s,;:.(-]+$/, "")}…`;
}

/* The <head> tags of a page, with Open Graph and Twitter for the previews in Discord, WhatsApp and so on. */
export function headTags({ title, description, url, type = "article", image = `${SITE}/og.png`, noindex = false }) {
  const t = escape(title);
  const d = escape(description);
  return `    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t}</title>
    <meta name="description" content="${d}" />
    ${noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${SITE}${url}" />`}
    <meta name="theme-color" content="#120A1C" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="Jabu" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:url" content="${SITE}${url}" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />
    <meta name="twitter:image" content="${image}" />`;
}

export function header({ badge, menu }) {
  return `    <header class="navbar">
      <a class="skip" href="#conteudo">Pular para o conteúdo</a>
      <div class="navbar-bar">
        <div class="navbar-left">
          <a href="/" class="navbar-logo" aria-label="Jabu, ir para o início"><img src="/logo.svg" alt="Jabu" width="76" height="35" /></a>
          ${badge ? `<span class="docs-badge">${badge}</span>` : ""}
        </div>
        <nav class="navbar-links" aria-label="Principal">
          <a href="/docs/"${badge === "docs" ? ' aria-current="page"' : ""}>Documentação</a>
          <a href="/marketplace/"${badge === "pacotes" ? ' aria-current="page"' : ""}>Pacotes</a>
          <a href="/#exemplos">Exemplos</a>
          <a href="https://discord.gg/EQHv5rhUmX" rel="noopener">Discord</a>
          <a href="https://github.com/jabulang/jabu" rel="noopener">GitHub</a>
        </nav>
        <div class="navbar-actions">
          <a class="button button-primary navbar-cta" href="/#instalar">Instalar</a>
          ${menu ? '<button class="docs-menu-button" type="button" aria-expanded="false" aria-controls="docs-nav">Menu</button>' : ""}
        </div>
      </div>
    </header>`;
}

// The <link> and <script> tags Vite wrote for the home page: the docs only need its CSS.
export async function cssFromHome(OUT) {
  const home = await readFile(join(OUT, "index.html"), "utf8");
  const links = home.match(/<link[^>]+rel="stylesheet"[^>]*>/g) ?? [];
  if (links.length === 0) throw new Error("could not find the CSS in dist/index.html (run vite build first)");
  return links.map((link) => `    ${link}`).join("\n");
}
