// The package pages: /marketplace/ with every package and /package/<name>/ for each one.
//
// The list comes from github.com/jabulang/packages: each package is a packages/<name>/manifest.json.
// The whole repository comes as one .tar.gz (codeload, which has no API limit), and each package's
// README comes from its own repository, at the commit of its newest version.
//
// The build runs this once, and the server runs it again every 30 minutes, so a package that was
// just accepted shows up without a new deploy.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { Marked } from "marked";
import { SITE, cssFromHome, describe, escape, footer, header, headTags, highlight, looksLikeJabu } from "./layout.mjs";

const REGISTRY = "https://codeload.github.com/jabulang/packages/tar.gz/refs/heads/main";
const REGISTRY_PAGE = "https://github.com/jabulang/packages";
const NAME = /^[a-z][a-z0-9_]{1,31}$/;

/* The files of a .tar.gz, by name. Only what is needed for GitHub's tarballs. */
function untar(buffer) {
  const data = gunzipSync(buffer);
  const files = new Map();
  let longName = null;
  for (let at = 0; at + 512 <= data.length; ) {
    const block = data.subarray(at, at + 512);
    if (block.every((b) => b === 0)) break;
    const field = (start, length) => block.subarray(start, start + length).toString("utf8").replace(/\0.*$/s, "");
    const size = parseInt(field(124, 12).trim() || "0", 8);
    const type = field(156, 1);
    const prefix = field(345, 155);
    let name = longName ?? (prefix ? `${prefix}/${field(0, 100)}` : field(0, 100));
    longName = null;
    const body = data.subarray(at + 512, at + 512 + size);
    if (type === "x") {
      const path = body.toString("utf8").match(/\d+ path=([^\n]*)\n/);
      if (path) longName = path[1];
    } else if (type === "0" || type === "") {
      files.set(name.replace(/^[^/]+\//, ""), body.toString("utf8"));
    }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
}

async function download(url, timeout = 15000) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout), headers: { "User-Agent": "jabu-site" } });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}

// "1.10.0" comes after "1.9.0"
function compareVersions(a, b) {
  const pa = a.split(/[.-]/).map((p) => Number(p) || 0);
  const pb = b.split(/[.-]/).map((p) => Number(p) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  }
  return 0;
}

// "https://github.com/0xviny/jabux" -> { owner: "0xviny", repo: "jabux" }
function githubRepo(url) {
  const match = String(url ?? "").match(/^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  return match ? { owner: match[1], repo: match[2] } : null;
}

export async function loadPackages() {
  const files = untar(Buffer.from(await (await download(REGISTRY, 30000)).arrayBuffer()));
  const packages = [];
  for (const [path, text] of files) {
    const match = path.match(/^packages\/([^/]+)\/manifest\.json$/);
    if (!match || !NAME.test(match[1])) continue;
    let manifest;
    try {
      manifest = JSON.parse(text);
    } catch {
      continue;
    }
    if (manifest.name !== match[1] || !Array.isArray(manifest.versions) || manifest.versions.length === 0) continue;
    const versions = manifest.versions
      .filter((v) => typeof v?.version === "string" && /^[0-9a-f]{40}$/.test(v.commit ?? ""))
      .sort((a, b) => compareVersions(b.version, a.version));
    if (versions.length === 0) continue;
    packages.push({
      name: manifest.name,
      description: String(manifest.description ?? ""),
      authors: Array.isArray(manifest.authors) ? manifest.authors : [],
      license: String(manifest.license ?? ""),
      repository: String(manifest.repository ?? ""),
      keywords: Array.isArray(manifest.keywords) ? manifest.keywords.map(String).slice(0, 12) : [],
      iconField: typeof manifest.icon === "string" ? manifest.icon : "",
      versions,
      latest: versions[0],
      readme: "",
      project: null,
    });
  }

  // the README and jabu.json of the newest version, from the package's own repository
  await Promise.all(
    packages.map(async (pkg) => {
      const repo = githubRepo(pkg.repository);
      if (!repo) return;
      const base = `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${pkg.latest.commit}/`;
      pkg.raw = base;
      pkg.blob = `https://github.com/${repo.owner}/${repo.repo}/blob/${pkg.latest.commit}/`;
      for (const name of ["README.md", "readme.md", "Readme.md"]) {
        const text = await download(base + name).then((r) => r.text()).catch(() => null);
        if (text) {
          pkg.readme = text.slice(0, 200000);
          break;
        }
      }
      pkg.project = await download(base + "jabu.json").then((r) => r.json()).catch(() => null);
    }),
  );
  for (const pkg of packages) pkg.icon = iconOf(pkg);
  return packages.sort((a, b) => a.name.localeCompare(b.name));
}

/* The package's picture: "icon" in the registry's manifest (an https address), or in its
   jabu.json (an https address, or a file of the repository like "icon.png"). None if it has none. */
const ICON_FILE = /\.(png|jpe?g|gif|webp|svg)$/i;

function iconOf(pkg) {
  const given = pkg.iconField || (typeof pkg.project?.icon === "string" ? pkg.project.icon : "");
  if (!given) return "";
  if (/^https:\/\//.test(given)) return given;
  const file = given.replace(/^\.\//, "");
  if (!pkg.raw || file.includes("..") || file.startsWith("/") || /^[a-z]+:/i.test(file) || !ICON_FILE.test(file)) return "";
  return pkg.raw + file.split("/").map(encodeURIComponent).join("/");
}

function iconImg(pkg, size, className) {
  if (!pkg.icon) return "";
  return `<img class="${className}" src="${escape(pkg.icon)}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
}

/* The HTML a README may have: layout and images, never scripts, styles or events.
   Each tag is rebuilt from scratch with only the allowed attributes. */
const SAFE_TAGS = new Set(["a", "img", "div", "p", "br", "hr", "span", "strong", "b", "em", "i", "u", "s", "code",
  "pre", "kbd", "sub", "sup", "small", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "details", "summary",
  "picture", "source", "table", "thead", "tbody", "tr", "th", "td", "blockquote", "center"]);
const SAFE_ATTRS = new Set(["href", "src", "srcset", "alt", "title", "width", "height", "align", "colspan", "rowspan", "open", "media"]);

export function cleanHtml(html, safeUrl) {
  return html.replace(/<!--[\s\S]*?-->/g, "").split(/(<[^>]*>)/).map((part) => {
    const tag = part.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*?)(\/?)\s*>$/);
    if (!tag) return part.startsWith("<") ? "" : escape(part);
    const [, closing, rawName, rawAttrs, selfClosing] = tag;
    let name = rawName.toLowerCase();
    if (!SAFE_TAGS.has(name)) return "";
    if (name === "center") name = "div";
    if (closing) return `</${name}>`;
    const attrs = [];
    for (const match of rawAttrs.matchAll(/([a-zA-Z-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const attr = match[1].toLowerCase();
      if (!SAFE_ATTRS.has(attr) || attr === "srcset") continue;   // srcset: many URLs at once, left out
      let text = (match[2] ?? match[3] ?? match[4] ?? "").replace(/&amp;/g, "&");
      if (attr === "href" || attr === "src") {
        text = safeUrl(text.trim(), attr === "src");
        if (!text) continue;
      }
      attrs.push(text === "" && attr === "open" ? "open" : `${attr}="${escape(text)}"`);
    }
    if (name === "a") attrs.push('rel="noopener nofollow ugc"');
    if (name === "img") attrs.push('loading="lazy"');
    if (name === "div" && rawName.toLowerCase() === "center") attrs.push('align="center"');
    return `<${name}${attrs.length ? " " + attrs.join(" ") : ""}${selfClosing || name === "img" || name === "br" || name === "hr" ? " /" : ""}>`;
  }).join("");
}

/* The README as HTML. It comes from someone else's repository, so its HTML goes through cleanHtml:
   layout and images stay, anything that could run is dropped. Relative links and images point
   to that repository, at the commit of the version. */
function renderReadme(pkg) {
  const marked = new Marked({ gfm: true });
  const safeUrl = (href, raw) => {
    if (/^(https?:|mailto:|#)/i.test(href)) return href;
    if (/^[a-z]+:/i.test(href)) return null;   // javascript:, data: and the like
    const path = href.replace(/^\.?\//, "");
    if (!pkg.blob) return null;
    return (raw ? pkg.raw : pkg.blob) + path;
  };
  marked.use({
    renderer: {
      html({ text }) {
        return cleanHtml(text, safeUrl);
      },
      code({ text, lang }) {
        const jabu = lang === "jabu" || (!lang && looksLikeJabu(text));
        const body = jabu ? highlight(text) : escape(text);
        const label = jabu ? "jabu" : escape(lang || "terminal");
        return `<div class="docs-code"><div class="docs-code-bar"><span>${label}</span>` +
          `<button type="button" class="docs-copy" aria-label="Copiar código">Copiar</button></div>` +
          `<pre><code>${body}</code></pre></div>\n`;
      },
      heading({ tokens, depth }) {
        const level = Math.min(depth + 1, 6);   // the page already has its h1: the package name
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const target = safeUrl(href, false);
        if (!target) return inner;
        const titleAttr = title ? ` title="${escape(title)}"` : "";
        const external = /^https?:/.test(target) ? ' rel="noopener nofollow ugc"' : "";
        return `<a href="${escape(target)}"${titleAttr}${external}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const target = safeUrl(href, true);
        if (!target) return escape(text);
        const titleAttr = title ? ` title="${escape(title)}"` : "";
        return `<img src="${escape(target)}" alt="${escape(text)}"${titleAttr} loading="lazy" />`;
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
  // the README usually starts with the name as a title, which the page already shows
  const source = pkg.readme.replace(/^\s*#\s+[^\n]*\n/, "");
  return marked.parse(source);
}

const authorsOf = (pkg) =>
  pkg.authors
    .map((a) => {
      const name = escape(String(a?.name ?? a?.github ?? ""));
      const login = String(a?.github ?? "");
      return /^[A-Za-z0-9-]{1,39}$/.test(login)
        ? `<a href="https://github.com/${login}" rel="noopener">${name}</a>`
        : name;
    })
    .filter(Boolean)
    .join(", ");

const installBox = (name) => `<div class="pkg-install">
          <code>jabu install ${escape(name)}</code>
          <button type="button" class="pkg-copy" data-copy="jabu install ${escape(name)}" aria-label="Copiar o comando">Copiar</button>
        </div>`;

const SCRIPT = `
(() => {
  document.querySelectorAll("button[data-copy], .docs-copy").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy ?? button.closest(".docs-code").querySelector("code").innerText;
      const label = button.textContent;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copiado!";
      } catch {
        button.textContent = "Não deu";
      }
      setTimeout(() => (button.textContent = label), 1600);
    });
  });
  const search = document.querySelector(".pkg-search input");
  if (search) {
    const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    const cards = [...document.querySelectorAll(".pkg-card[data-search]")];
    const empty = document.querySelector(".pkg-empty");
    search.addEventListener("input", () => {
      const words = plain(search.value.trim()).split(/\\s+/).filter(Boolean);
      let shown = 0;
      for (const card of cards) {
        const ok = words.every((w) => plain(card.dataset.search).includes(w));
        card.hidden = !ok;
        if (ok) shown++;
      }
      empty.hidden = shown > 0;
    });
  }
})();
`;

function listPage(head, packages) {
  const cards = packages
    .map((pkg) => {
      const search = escape([pkg.name, pkg.description, ...pkg.keywords, ...pkg.authors.map((a) => a?.name ?? "")].join(" "));
      const keywords = pkg.keywords.slice(0, 3).map((k) => `<span class="pkg-tag">${escape(k)}</span>`).join("");
      return `        <article class="pkg-card" data-search="${search}">
          <div class="pkg-card-head">
            <h2>${iconImg(pkg, 32, "pkg-icon")}<a href="/package/${pkg.name}/">${escape(pkg.name)}</a></h2>
            <span class="pkg-version">v${escape(pkg.latest.version)}</span>
          </div>
          <p>${escape(pkg.description)}</p>
          <div class="pkg-card-install">
            <code>jabu install ${escape(pkg.name)}</code>
            <button type="button" data-copy="jabu install ${escape(pkg.name)}" aria-label="Copiar o comando">Copiar</button>
          </div>
          <div class="pkg-card-foot">
            <span class="pkg-authors">${authorsOf(pkg) || "&nbsp;"}</span>
            <span class="pkg-tags">${keywords}</span>
          </div>
        </article>`;
    })
    .join("\n");
  const count = packages.length === 1 ? "1 pacote" : `${packages.length} pacotes`;
  return `<!doctype html>
<html lang="pt-BR">
  <head>
${headTags({
    title: "Pacotes da Jabu",
    description: `Bibliotecas feitas pela comunidade pra Jabu: ${count}, prontos pra instalar com um comando: web, terminal, bots e mais.`,
    url: "/marketplace/",
    type: "website",
  })}
${head}
  </head>
  <body class="pkg-body">
${header({ badge: "pacotes", menu: false })}
    <main class="pkg-main" id="conteudo">
      <section class="pkg-hero">
        <div class="pkg-hero-text">
          <h1>Pacotes</h1>
          <p>Bibliotecas feitas pela comunidade. Achou uma que serve? É um comando pra instalar.</p>
        </div>
        <a class="button button-primary" href="/docs/guias/pacotes/">Publicar pacote</a>
      </section>

      <div class="pkg-toolbar">
        <label class="pkg-search">
          <span class="visually-hidden">Buscar pacotes</span>
          <input type="search" placeholder="Buscar por nome, assunto ou autor" autocomplete="off" />
        </label>
        <span class="pkg-count">${count}</span>
      </div>

      <section class="pkg-grid" aria-label="Pacotes">
${cards}
        <a class="pkg-card pkg-card-new" href="/docs/guias/pacotes/">
          <strong>Seu pacote aqui</strong>
          <span>Fez uma biblioteca em Jabu? Publique e ela aparece nesta lista.</span>
        </a>
      </section>
      <p class="pkg-empty" hidden>Nenhum pacote com esse nome ainda. Que tal <a href="/docs/guias/pacotes/">criar ele</a>?</p>

      <section class="pkg-steps" aria-label="Como usar um pacote">
        <div><span>1</span><p>Instale na pasta do projeto</p><code>jabu install logger</code></div>
        <div><span>2</span><p>Importe no código</p><code>import logger</code></div>
        <div><span>3</span><p>Use</p><code>logger.info("pronto")</code></div>
      </section>
    </main>
    <script>${SCRIPT}</script>
${footer()}
  </body>
</html>
`;
}

function packagePage(head, pkg) {
  const readme = pkg.readme ? renderReadme(pkg) : "";
  const description = pkg.description || (readme ? describe(readme) : `O pacote ${pkg.name} pra Jabu.`);
  const deps = Object.entries(pkg.project?.dependencies ?? {})
    .filter(([name]) => NAME.test(name))
    .map(([name, version]) => `<li><a href="/package/${name}/">${escape(name)}</a> <span>${escape(String(version))}</span></li>`)
    .join("");
  const versions = pkg.versions
    .slice(0, 12)
    .map((v, i) => `<li><code>${escape(v.version)}</code>${i === 0 ? " <span>mais nova</span>" : ""}</li>`)
    .join("");
  const keywords = pkg.keywords.map((k) => `<span class="pkg-tag">${escape(k)}</span>`).join("");
  const repo = /^https:\/\//.test(pkg.repository) ? escape(pkg.repository) : "";
  const templateNames = pkg.project?.templates && typeof pkg.project.templates === "object" ? Object.keys(pkg.project.templates) : [];
  const templates = templateNames
    .filter((t) => /^[a-zA-Z0-9_-]{1,40}$/.test(t))
    .slice(0, 12)
    .map((t) => `<li><code>jabu init ${escape(pkg.name)}:${escape(t)}</code></li>`)
    .join("");
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: pkg.name,
    description,
    codeRepository: pkg.repository || undefined,
    programmingLanguage: { "@type": "ComputerLanguage", name: "Jabu", url: SITE },
    version: pkg.latest.version,
    license: pkg.license || undefined,
    author: pkg.authors.map((a) => ({ "@type": "Person", name: String(a?.name ?? a?.github ?? "") })),
    keywords: pkg.keywords.join(", ") || undefined,
    url: `${SITE}/package/${pkg.name}/`,
    image: pkg.icon || undefined,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="pt-BR">
  <head>
${headTags({ title: `${pkg.name} · Pacotes da Jabu`, description, url: `/package/${pkg.name}/` })}
    <script type="application/ld+json">${jsonLd}</script>
${head}
  </head>
  <body class="pkg-body">
${header({ badge: "pacotes", menu: false })}
    <main class="pkg-main" id="conteudo">
      <nav class="pkg-back"><a href="/marketplace/">← Todos os pacotes</a></nav>
      <div class="pkg-page">
        <div class="pkg-content">
          <header class="pkg-title${pkg.icon ? " pkg-title-icon" : ""}">
            ${iconImg(pkg, 72, "pkg-icon-big")}
            <h1>${escape(pkg.name)} <span class="pkg-version">${escape(pkg.latest.version)}</span></h1>
            <p>${escape(pkg.description)}</p>
            ${keywords ? `<div class="pkg-tags">${keywords}</div>` : ""}
          </header>
          ${installBox(pkg.name)}
          <p class="pkg-use">Depois, no seu código: <code>import ${escape(pkg.name)}</code></p>
          <article class="docs-prose pkg-readme">
${readme || `<p>Esse pacote ainda não tem README.${repo ? ` Veja o código no <a href="${repo}" rel="noopener">repositório</a>.` : ""}</p>`}
          </article>
        </div>
        <aside class="pkg-side">
          <dl>
            <dt>Versão</dt><dd>${escape(pkg.latest.version)}</dd>
            ${pkg.authors.length ? `<dt>${pkg.authors.length > 1 ? "Autores" : "Autor"}</dt><dd>${authorsOf(pkg)}</dd>` : ""}
            ${pkg.license ? `<dt>Licença</dt><dd>${escape(pkg.license)}</dd>` : ""}
            ${repo ? `<dt>Repositório</dt><dd><a href="${repo}" rel="noopener">${escape(pkg.repository.replace(/^https:\/\/(www\.)?/, ""))}</a></dd>` : ""}
          </dl>
          ${templates ? `<h2>Templates</h2><ul class="pkg-list pkg-templates">${templates}</ul>` : ""}
          ${deps ? `<h2>Usa</h2><ul class="pkg-list">${deps}</ul>` : ""}
          <h2>Versões</h2>
          <ul class="pkg-list pkg-versions">${versions}</ul>
          <p class="pkg-report"><a href="${REGISTRY_PAGE}/blob/main/packages/${pkg.name}/manifest.json" rel="noopener">Ver no registro</a></p>
        </aside>
      </div>
    </main>
    <script>${SCRIPT}</script>
${footer()}
  </body>
</html>
`;
}

/* Writes dist/marketplace/, dist/package/<name>/ and dist/sitemap-packages.xml.
   Returns the package names, or throws when the registry can't be read (the old pages stay). */
export async function buildMarketplace(out) {
  const head = await cssFromHome(out);
  const packages = await loadPackages();

  await mkdir(join(out, "marketplace"), { recursive: true });
  await writeFile(join(out, "marketplace", "index.html"), listPage(head, packages));

  // a package that left the registry loses its page
  await rm(join(out, "package"), { recursive: true, force: true });
  for (const pkg of packages) {
    await mkdir(join(out, "package", pkg.name), { recursive: true });
    await writeFile(join(out, "package", pkg.name, "index.html"), packagePage(head, pkg));
  }

  const urls = ["/marketplace/", ...packages.map((p) => `/package/${p.name}/`)];
  await writeFile(
    join(out, "sitemap-packages.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><changefreq>daily</changefreq><priority>0.7</priority></url>`).join("\n")}
</urlset>
`,
  );
  await writeFile(join(out, "packages.json"), JSON.stringify(packages.map((p) => ({
    name: p.name, description: p.description, version: p.latest.version, keywords: p.keywords,
  }))));
  return packages.map((p) => p.name);
}

// node scripts/marketplace.mjs: builds the pages once (the build uses this)
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("marketplace.mjs")) {
  const { fileURLToPath } = await import("node:url");
  const out = fileURLToPath(new URL("../dist/", import.meta.url));
  try {
    const names = await buildMarketplace(out);
    console.log(`marketplace: ${names.length} packages (${names.join(", ")})`);
  } catch (error) {
    // the site still works without the package pages; the server tries again when it starts
    console.error(`marketplace: could not read the registry: ${error.message}`);
    await mkdir(join(out, "marketplace"), { recursive: true });
    await readFile(join(out, "marketplace", "index.html")).catch(() =>
      writeFile(join(out, "marketplace", "index.html"), "<!doctype html><meta http-equiv=\"refresh\" content=\"0; url=/\">"));
  }
}
