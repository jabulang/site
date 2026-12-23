// Turns content/docs/*.md into pages in dist/docs/, with the same look as the rest of the site.
// Runs after `vite build`, so it can reuse the CSS that Vite made.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { siBun, siC, siGo, siNodedotjs, siPython } from "simple-icons";
import { SITE, cssFromHome, describe, escape, footer, header, headTags, highlight, looksLikeJabu, plainText } from "./layout.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = join(ROOT, "content", "docs");
const OUT = join(ROOT, "dist");
const EDIT = "https://github.com/jabulang/jabu/edit/main/docs/";

const GROUPS = [
  { name: "A linguagem", test: (file) => !file.includes("/") && file !== "README.md" },
  { name: "Biblioteca padrão", test: (file) => file.startsWith("std/") },
  { name: "Guias", test: (file) => file.startsWith("guias/") },
];
const STD_ORDER = ["fs", "time", "env", "json", "http", "ws", "term", "crypto", "image"];
const GUIDE_ORDER = ["api", "deploy", "pacotes", "editores", "desempenho"];

// "02-valores.md" -> "/docs/valores/", "std/fs.md" -> "/docs/std/fs/", "README.md" -> "/docs/"
function urlOf(file) {
  if (file === "README.md") return "/docs/";
  const parts = file.replace(/\.md$/, "").split("/");
  parts[parts.length - 1] = parts[parts.length - 1].replace(/^\d+-/, "");
  // As páginas da biblioteca padrão ficam em /docs/jabu/, igual ao import (os arquivos continuam em std/).
  if (parts[0] === "std") parts[0] = "jabu";
  return `/docs/${parts.join("/")}/`;
}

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

/* ```barras: a chart instead of a table. First line: the titles of the columns;
   then "name | 66 ms | 1,7 MB". The longest bar of each column fills the space,
   and the row whose name starts with "Jabu" stands out. */
const LOGOS = { c: siC, go: siGo, node: siNodedotjs, bun: siBun, python: siPython };
function languageOf(name) {
  const first = name.toLowerCase().split(/[\s(]/)[0];
  return first === "jabu" || LOGOS[first] ? first : "";
}
function logo(lang) {
  if (lang === "jabu") return '<img class="docs-bars-logo for-dark" src="/simbolo.svg" alt="" width="16" height="16" /><img class="docs-bars-logo for-light" src="/simbolo-claro.svg" alt="" width="16" height="16" />';
  if (!LOGOS[lang]) return "";
  return `<svg class="docs-bars-logo lang-${lang}" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${LOGOS[lang].path}"/></svg>`;
}

function bars(text) {
  const lines = text.trim().split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
  const [titles, ...rows] = lines;
  const number = (cell) => Number.parseFloat(String(cell ?? "").replace(",", ".")) || 0;
  const max = titles.map((_, c) => Math.max(...rows.map((row) => number(row[c + 1])), 0));
  const cells = rows
    .map((row) => {
      const mine = /^jabu\b/i.test(row[0]) ? " docs-bars-mine" : "";
      const lang = languageOf(row[0]);
      const columns = titles
        .map((_, c) => {
          const value = number(row[c + 1]);
          const width = max[c] > 0 ? Math.max(1.5, (value / max[c]) * 100) : 0;
          return `<span class="docs-bars-cell"><span class="docs-bars-bar" style="width:${width.toFixed(1)}%"></span>` +
            `<span class="docs-bars-value">${escape(row[c + 1] ?? "")}</span></span>`;
        })
        .join("");
      return `<div class="docs-bars-row${mine}${lang ? ` bench-${lang}` : ""}"><span class="docs-bars-name">${logo(lang)}${escape(row[0])}</span>${columns}</div>`;
    })
    .join("\n");
  const head = titles.map((title) => `<span>${escape(title)}</span>`).join("");
  return `<div class="docs-bars" style="--columns:${titles.length}"><div class="docs-bars-head"><span></span>${head}</div>\n${cells}</div>\n`;
}

/* ```destaques: "2x | mais rápida que o Node", one card per line. */
function highlights(text) {
  const cards = text
    .trim()
    .split("\n")
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .map(([big, small]) => `<div class="docs-stat"><strong>${escape(big)}</strong><span>${escape(small ?? "")}</span></div>`)
    .join("");
  return `<div class="docs-stats">${cards}</div>\n`;
}

function makeMarked(file) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code({ text, lang }) {
        if (lang === "barras") return bars(text);
        if (lang === "destaques") return highlights(text);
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

// The page for an address that does not exist. The server sends it with status 404.
function missingPage(head) {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
${headTags({ title: "Página não encontrada · Jabu", description: "Essa página não existe.", url: "/404", noindex: true })}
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
${footer()}
  </body>
</html>
`;
}

// "Nesta página": the h2 of the page, for the column on the right.
function contents(body) {
  const items = [...body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, inner]) => {
    const text = inner.replace(/<a class="docs-anchor"[^>]*>#<\/a>/, "").replace(/<[^>]+>/g, "").trim();
    return `<a href="#${id}">${text}</a>`;
  });
  if (items.length < 2) return "";
  return `<aside class="docs-toc" aria-label="Nesta página"><p>Nesta página</p><nav>${items.join("")}</nav></aside>`;
}

function page({ head, current, pages, body, prev, next }) {
  const toc = contents(body);
  const crumb = current.url === "/docs/" ? "" :
    `<p class="docs-crumb"><a href="/docs/">Documentação</a><span aria-hidden="true">/</span>${escape(current.group)}</p>`;
  const title = current.url === "/docs/" ? "Documentação da Jabu" : `${current.title} · Documentação da Jabu`;
  return `<!doctype html>
<html lang="pt-BR">
  <head>
${headTags({ title, description: current.description, url: current.url })}
${head}
  </head>
  <body class="docs-body">
${header({ badge: "docs", menu: true })}

    <div class="docs${toc ? " has-toc" : ""}">
      <aside class="docs-side" id="docs-nav">
        <label class="docs-search">
          <span class="visually-hidden">Buscar na documentação</span>
          <input type="search" placeholder="Buscar nas docs" autocomplete="off" />
          <kbd aria-hidden="true">/</kbd>
        </label>
        <div class="docs-results" hidden></div>
        <nav class="docs-nav" aria-label="Documentação">${sidebar(pages, current)}</nav>
      </aside>

      <main class="docs-main" id="conteudo">
        ${crumb}
        <article class="docs-prose">
${body}
        </article>
        <nav class="docs-pager" aria-label="Outras páginas">
          ${prev ? `<a class="docs-prev" href="${prev.url}"><small>Anterior</small>${escape(prev.short)}</a>` : "<span></span>"}
          ${next ? `<a class="docs-next" href="${next.url}"><small>Próxima</small>${escape(next.short)}</a>` : "<span></span>"}
        </nav>
        <p class="docs-edit"><a href="${EDIT}${current.file}" rel="noopener">Editar esta página no GitHub</a></p>
      </main>
      ${toc}
    </div>

    <script>${CLIENT}</script>
${footer()}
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
  const label = menu.querySelector("span");
  const setMenu = (open) => {
    side.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Fechar" : "Menu";
  };
  menu.addEventListener("click", () => setMenu(!side.classList.contains("is-open")));
  side.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) setMenu(false);
  });

  const tocLinks = [...document.querySelectorAll(".docs-toc a")];
  if (tocLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(tocLinks.map((link) => [decodeURIComponent(link.hash.slice(1)), link]));
    const visible = new Set();
    const mark = () => {
      const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
      let current = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < window.innerHeight * 0.35) current = h;
      tocLinks.forEach((link) => link.classList.toggle("is-current", byId.get(current.id) === link));
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      mark();
    }, { rootMargin: "-100px 0px -60% 0px" });
    byId.forEach((_, id) => { const h = document.getElementById(id); if (h) observer.observe(h); });
    window.addEventListener("scroll", mark, { passive: true });
    mark();
  }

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

const head = await cssFromHome(OUT);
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
  // a page can choose its own: <!-- description: ... --> anywhere in the .md
  const chosen = source.match(/<!--\s*description:\s*([\s\S]*?)\s*-->/)?.[1];
  const firstParagraph = chosen ? chosen.replace(/\s+/g, " ").trim() : describe(html);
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

const urls = ["/pt/", "/en/", ...pages.map((p) => p.url)];
// sitemap.xml lists two sitemaps: the docs (made here) and the packages (made by marketplace.mjs,
// and again by the server every 30 minutes)
await writeFile(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE}/sitemap-docs.xml</loc></sitemap>
  <sitemap><loc>${SITE}/sitemap-packages.xml</loc></sitemap>
</sitemapindex>
`,
);
await writeFile(
  join(OUT, "sitemap-docs.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><changefreq>weekly</changefreq><priority>${u === "/pt/" || u === "/en/" ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>
`,
);

console.log(`docs: ${pages.length} pages in dist/docs (${relative(ROOT, OUT).split(sep).join("/")})`);
