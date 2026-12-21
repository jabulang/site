// Turns content/docs/*.md into pages in dist/docs/, with the same look as the rest of the site.
// Runs after `vite build`, so it can reuse the CSS that Vite made.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = join(ROOT, "content", "docs");
const OUT = join(ROOT, "dist");
const SITE = "https://jabu.vinipires.dev";
const EDIT = "https://github.com/jabulang/jabu/edit/main/docs/";

const GROUPS = [
  { name: "A linguagem", test: (file) => !file.includes("/") && file !== "README.md" },
  { name: "Biblioteca padrão", test: (file) => file.startsWith("std/") },
  { name: "Guias", test: (file) => file.startsWith("guias/") },
];
const STD_ORDER = ["fs", "time", "env", "json", "http", "ws", "term"];
const GUIDE_ORDER = ["api", "deploy", "pacotes"];

// "02-valores.md" -> "/docs/valores/", "std/fs.md" -> "/docs/std/fs/", "README.md" -> "/docs/"
function urlOf(file) {
  if (file === "README.md") return "/docs/";
  const parts = file.replace(/\.md$/, "").split("/");
  parts[parts.length - 1] = parts[parts.length - 1].replace(/^\d+-/, "");
  // As páginas da biblioteca padrão ficam em /docs/jabu/, igual ao import (os arquivos continuam em std/).
  if (parts[0] === "std") parts[0] = "jabu";
  return `/docs/${parts.join("/")}/`;
}

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Jabu highlighting, with the same colors as the code on the home page and the VS Code extension.
const KEYWORDS = new Set(["fn", "let", "var", "if", "else", "for", "in", "to", "while", "break", "continue",
  "return", "struct", "import", "as", "pub", "extern", "catch", "and", "or", "error"]);
const CONSTANTS = new Set(["true", "false", "none"]);
const TYPES = new Set(["int", "bool", "str"]);

function highlight(code) {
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

const looksLikeJabu = (code) => /^\s*(fn |import |pub |struct |let |var )/m.test(code);

function slug(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function listMarkdown(folder, prefix = "") {
  const files = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) files.push(...(await listMarkdown(join(folder, entry.name), `${name}/`)));
    else if (entry.name.endsWith(".md")) files.push(name);
  }
  return files;
}

function order(files) {
  const rank = (file) => {
    if (file === "README.md") return [0, 0, file];
    if (file.startsWith("std/")) return [2, STD_ORDER.indexOf(posix.basename(file, ".md")), file];
    if (file.startsWith("guias/")) return [3, GUIDE_ORDER.indexOf(posix.basename(file, ".md")), file];
    return [1, 0, file];
  };
  return files.sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2].localeCompare(y[2]);
  });
}

function makeMarked(file) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code({ text, lang }) {
        const jabu = lang === "jabu" || (!lang && looksLikeJabu(text));
        const body = jabu ? highlight(text) : escape(text);
        const label = jabu ? "jabu" : lang || "terminal";
        return `<div class="docs-code"><div class="docs-code-bar"><span>${label}</span>` +
          `<button type="button" class="docs-copy" aria-label="Copiar código">Copiar</button></div>` +
          `<pre><code>${body}</code></pre></div>\n`;
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth === 1) return `<h1>${inner}</h1>\n`;
        const id = slug(inner);
        return `<h${depth} id="${id}"><a class="docs-anchor" href="#${id}" aria-hidden="true">#</a>${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        let target = href;
        const external = /^[a-z]+:/i.test(href);
        if (!external && !href.startsWith("#")) {
          const [path, hash] = href.split("#");
          const resolved = posix.normalize(posix.join(posix.dirname(file), path));
          if (resolved.endsWith(".md") && !resolved.startsWith("..")) {
            target = urlOf(resolved) + (hash ? `#${hash}` : "");
          } else {
            target = `https://github.com/jabulang/jabu/tree/main/${posix.normalize(posix.join("docs", posix.dirname(file), path))}`;
          }
        }
        const titleAttr = title ? ` title="${escape(title)}"` : "";
        const rel = /^https?:/.test(target) ? ' rel="noopener"' : "";
        return `<a href="${target}"${titleAttr}${rel}>${inner}</a>`;
      },
      table(token) {
        const head = token.header.map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`).join("");
        const rows = token.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join("")}</tr>`)
          .join("\n");
        return `<div class="docs-table"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  return marked;
}

function plainText(html, keepCode = false) {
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

function sidebar(pages, current) {
  const groups = GROUPS.map((group) => {
    const links = pages
      .filter((page) => group.test(page.file))
      .map((page) =>
        `<a href="${page.url}"${page.url === current.url ? ' aria-current="page"' : ""}>${escape(page.short)}</a>`)
      .join("");
    return `<div class="docs-group"><h2>${group.name}</h2>${links}</div>`;
  }).join("");
  return `<a class="docs-home${current.url === "/docs/" ? " is-current" : ""}" href="/docs/">Visão geral</a>${groups}`;
}

function header({ badge, menu }) {
  return `    <header class="navbar">
      <a class="skip" href="#conteudo">Pular para o conteúdo</a>
      <div class="navbar-bar">
        <div class="navbar-left">
          <a href="/" class="navbar-logo" aria-label="Jabu, ir para o início"><img src="/logo.svg" alt="Jabu" width="76" height="35" /></a>
          ${badge ? `<span class="docs-badge">${badge}</span>` : ""}
        </div>
        <nav class="navbar-links" aria-label="Principal">
          <a href="/docs/"${badge === "docs" ? ' aria-current="page"' : ""}>Documentação</a>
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

// The page for an address that does not exist. The server sends it with status 404.
function missingPage(head) {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Página não encontrada · Jabu</title>
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#120A1C" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${head}
  </head>
  <body>
${header({ badge: "", menu: false })}
    <main class="missing" id="conteudo">
      <div>
        <p class="missing-code">404</p>
        <h1>Essa página não existe</h1>
        <p>O endereço pode ter mudado, ou tem alguma letra errada. Tenta por aqui:</p>
        <div class="missing-links">
          <a class="button button-primary" href="/">Página inicial</a>
          <a class="button button-ghost" href="/docs/">Documentação</a>
        </div>
      </div>
    </main>
  </body>
</html>
`;
}

function page({ head, current, pages, body, prev, next }) {
  const description = escape(current.description);
  const title = current.url === "/docs/" ? "Documentação da Jabu" : `${current.title} · Documentação da Jabu`;
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escape(title)}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${SITE}${current.url}" />
    <meta name="theme-color" content="#120A1C" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Jabu" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:url" content="${SITE}${current.url}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}/og.png" />
    <meta name="twitter:card" content="summary_large_image" />
${head}
  </head>
  <body class="docs-body">
${header({ badge: "docs", menu: true })}

    <div class="docs">
      <aside class="docs-side" id="docs-nav">
        <label class="docs-search">
          <span class="visually-hidden">Buscar na documentação</span>
          <input type="search" placeholder="Buscar na documentação" autocomplete="off" />
        </label>
        <div class="docs-results" hidden></div>
        <nav class="docs-nav" aria-label="Documentação">${sidebar(pages, current)}</nav>
      </aside>

      <main class="docs-main" id="conteudo">
        <article class="docs-prose">
${body}
        </article>
        <nav class="docs-pager" aria-label="Outras páginas">
          ${prev ? `<a class="docs-prev" href="${prev.url}"><small>Anterior</small>${escape(prev.short)}</a>` : "<span></span>"}
          ${next ? `<a class="docs-next" href="${next.url}"><small>Próxima</small>${escape(next.short)}</a>` : "<span></span>"}
        </nav>
        <p class="docs-edit"><a href="${EDIT}${current.file}" rel="noopener">Editar esta página no GitHub</a></p>
      </main>
    </div>

    <script>${CLIENT}</script>
  </body>
</html>
`;
}

// Copy buttons, the menu on phones and the search. Small and without libraries.
const CLIENT = `
(() => {
  document.querySelectorAll(".docs-copy").forEach((button) => {
    button.addEventListener("click", async () => {
      const code = button.closest(".docs-code").querySelector("code").innerText;
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "Copiado!";
      } catch {
        button.textContent = "Não deu";
      }
      setTimeout(() => (button.textContent = "Copiar"), 1600);
    });
  });

  const menu = document.querySelector(".docs-menu-button");
  const side = document.querySelector(".docs-side");
  menu.addEventListener("click", () => {
    const open = side.classList.toggle("is-open");
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Fechar" : "Menu";
  });

  const input = document.querySelector(".docs-search input");
  const results = document.querySelector(".docs-results");
  const nav = document.querySelector(".docs-nav");
  let index = null;
  const plain = (text) => text.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
  input.addEventListener("input", async () => {
    const query = plain(input.value.trim());
    if (!query) {
      results.hidden = true;
      nav.hidden = false;
      return;
    }
    if (!index) index = await fetch("/docs/search.json").then((r) => r.json()).catch(() => []);
    const words = query.split(/\\s+/);
    const found = index
      .map((page) => {
        const title = plain(page.title);
        const text = plain(page.text);
        if (!words.every((w) => title.includes(w) || text.includes(w))) return null;
        const score = words.reduce((s, w) => s + (title.includes(w) ? 10 : 0) + (text.split(w).length - 1), 0);
        const at = text.indexOf(words[0]);
        const snippet = at < 0 ? "" : page.text.slice(Math.max(0, at - 40), at + 90);
        return { page, score, snippet };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
    nav.hidden = true;
    results.hidden = false;
    results.replaceChildren();
    if (found.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Nada encontrado.";
      results.append(empty);
      return;
    }
    for (const { page, snippet } of found) {
      const link = document.createElement("a");
      link.href = page.url;
      const strong = document.createElement("strong");
      strong.textContent = page.title;
      const small = document.createElement("small");
      small.textContent = snippet ? "…" + snippet + "…" : page.group;
      link.append(strong, small);
      results.append(link);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== input) {
      event.preventDefault();
      input.focus();
    }
  });
})();
`;

// The <link> and <script> tags Vite wrote for the home page: the docs only need its CSS.
async function cssFromHome() {
  const home = await readFile(join(OUT, "index.html"), "utf8");
  const links = home.match(/<link[^>]+rel="stylesheet"[^>]*>/g) ?? [];
  if (links.length === 0) throw new Error("could not find the CSS in dist/index.html (run vite build first)");
  return links.map((link) => `    ${link}`).join("\n");
}

const head = await cssFromHome();
// If content/docs did not come with the upload, the docs come straight from the Jabu repository.
async function downloadDocs() {
  // Starts at docs/README.md and follows its links to the other pages, so no API is needed.
  const base = "https://raw.githubusercontent.com/jabulang/jabu/main/docs/";
  const queue = ["README.md"];
  const seen = new Set(queue);
  while (queue.length > 0) {
    const file = queue.shift();
    const response = await fetch(base + file, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`could not download docs/${file} (${response.status})`);
    const text = await response.text();
    const target = join(SOURCE, ...file.split("/"));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, text);
    for (const [, link] of text.matchAll(/\]\(([^)#:]+\.md)(?:#[^)]*)?\)/g)) {
      const next = posix.normalize(posix.join(posix.dirname(file), link));
      if (!next.startsWith("..") && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.size;
}

let found = await listMarkdown(SOURCE).catch(() => []);
if (found.length === 0) {
  console.log("docs: content/docs is empty, downloading the docs from github.com/jabulang/jabu");
  const count = await downloadDocs().catch((error) => {
    console.error(`docs: ${error.message}`);
    return 0;
  });
  found = count > 0 ? await listMarkdown(SOURCE) : [];
}
if (found.length === 0) {
  console.error("docs: there are no docs. Run `npm run docs:sync` and commit content/docs.");
  process.exit(1);
}
const files = order(found);
await mkdir(join(OUT, "docs"), { recursive: true });
const pages = [];
for (const file of files) {
  const source = await readFile(join(SOURCE, ...file.split("/")), "utf8");
  const html = makeMarked(file).parse(source);
  const title = (source.match(/^#\s+(.+)$/m)?.[1] ?? file).trim();
  const short = title.split(/:\s/)[0].replace(/^std\//, "std/");
  const firstParagraph = plainText(html.replace(/<h1>[\s\S]*?<\/h1>/, "")).slice(0, 160);
  const group = GROUPS.find((g) => g.test(file))?.name ?? "Documentação";
  pages.push({ file, url: urlOf(file), title, short, html, description: firstParagraph, group });
}

const reading = pages.filter((p) => p.file !== "README.md");
for (const current of pages) {
  const at = reading.indexOf(current);
  const prev = at > 0 ? reading[at - 1] : current.file === "README.md" ? null : pages[0];
  const next = current.file === "README.md" ? reading[0] : reading[at + 1] ?? null;
  const target = join(OUT, ...current.url.split("/").filter(Boolean), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, page({ head, current, pages, body: current.html, prev, next }));
}

await writeFile(join(OUT, "404.html"), missingPage(head));

await writeFile(
  join(OUT, "docs", "search.json"),
  JSON.stringify(pages.map((p) => ({ url: p.url, title: p.title, group: p.group, text: plainText(p.html, true) }))),
);

const urls = ["/", ...pages.map((p) => p.url)];
await writeFile(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><changefreq>weekly</changefreq><priority>${u === "/" ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>
`,
);

console.log(`docs: ${pages.length} pages in dist/docs (${relative(ROOT, OUT).split(sep).join("/")})`);
