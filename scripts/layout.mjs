import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BookOpen, Check, ChevronDown, Code2, Gauge, Heart, Moon, Package, Sun, Users } from "lucide-react";
import { siDiscord, siGithub } from "simple-icons";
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
    <meta name="color-scheme" content="dark light" />
    <script>(function(){var d=document.documentElement,t;d.classList.add("js");try{t=localStorage.getItem("jabu-tema")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m&&t==="light")m.setAttribute("content","#FBF9FE")})()</script>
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

const icon = (Icon, size = 16) => renderToStaticMarkup(createElement(Icon, { size, "aria-hidden": "true" }));

export function header({ badge, menu }) {
  const links = [
    ["/docs/", "Documentação", BookOpen, badge === "docs"],
    ["/marketplace/", "Pacotes", Package, badge === "pacotes"],
    ["/pt/#exemplos", "Exemplos", Code2, false],
    ["/docs/guias/desempenho/", "Desempenho", Gauge, false],
    ["/pt/#comunidade", "Comunidade", Users, false],
  ];
  const nav = links
    .map(([href, label, Icon, current]) => `<a href="${href}"${current ? ' aria-current="page"' : ""}>${icon(Icon)}${label}</a>`)
    .join("\n          ");
  return `    <header class="navbar">
      <a class="skip" href="#conteudo">Pular para o conteúdo</a>
      <div class="navbar-bar">
        <div class="navbar-left">
          <a href="/pt/" class="navbar-logo" aria-label="Jabu, ir para o início"><img class="for-dark" src="/logo.svg" alt="Jabu" width="76" height="35" /><img class="for-light" src="/logo-claro.svg" alt="Jabu" width="76" height="35" /></a>
          ${badge ? `<span class="navbar-section">${badge}</span>` : ""}
        </div>
        <nav class="navbar-links" aria-label="Principal">
          ${nav}
        </nav>
        <div class="navbar-actions">
          ${languagePicker()}
          <button type="button" class="navbar-icon theme-toggle" data-theme-toggle aria-label="Trocar entre tema claro e escuro">${icon(Sun, 18).replace("<svg", '<svg class="icon-sun"')}${icon(Moon, 18).replace("<svg", '<svg class="icon-moon"')}</button>
          <a class="button button-primary navbar-cta" href="/pt/#instalar">Instalar</a>
          ${menu ? `<button class="docs-menu-button" type="button" aria-expanded="false" aria-controls="docs-nav" aria-label="Abrir o menu da documentação">${icon(BookOpen, 16)}<span>Menu</span></button>` : ""}
        </div>
      </div>
    </header>
    <script>${SHARED}</script>`;
}

// The theme button and the wave on buttons, the same as on the home page (src/App.tsx).
const SHARED = `(function(){var b=document.querySelector("[data-theme-toggle]");if(b)b.addEventListener("click",function(){var d=document.documentElement,t=d.dataset.theme==="light"?"dark":"light";d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="light"?"#FBF9FE":"#120A1C");try{localStorage.setItem("jabu-tema",t)}catch(e){}});document.addEventListener("pointerdown",function(e){var t=e.target&&e.target.closest&&e.target.closest(".button");if(!t)return;var r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,w=document.createElement("span");w.className="ripple";w.style.width=w.style.height=s+"px";w.style.left=(e.clientX-r.left-s/2)+"px";w.style.top=(e.clientY-r.top-s/2)+"px";t.appendChild(w);w.addEventListener("animationend",function(){w.remove()})});var lb=document.querySelector("[data-lang-toggle]"),lm=document.querySelector(".lang-menu");if(lb&&lm){lb.addEventListener("click",function(){var o=lm.hidden;lm.hidden=!o;lb.setAttribute("aria-expanded",String(o))});document.addEventListener("pointerdown",function(e){if(!lm.hidden&&!e.target.closest(".lang-picker")){lm.hidden=true;lb.setAttribute("aria-expanded","false")}});lm.querySelectorAll("[data-lang]").forEach(function(b){b.addEventListener("click",function(){var l=b.getAttribute("data-lang");document.cookie="jabu-lang="+l+"; path=/; max-age=31536000; samesite=lax";try{localStorage.setItem("jabu-lang",l)}catch(e){}if(l==="en")location.assign("/en/");else{lm.hidden=true;lb.setAttribute("aria-expanded","false")}})})}})()`;

const brand = (path, label) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="${label}"><path d="${path}"/></svg>`;
const flag = (width) =>
  `<svg width="${width}" height="${Math.round((width * 14) / 20)}" viewBox="0 0 20 14" role="img" aria-label="Bandeira do Brasil"><rect width="20" height="14" rx="1.6" fill="#009c3b"/><path d="M10 1.4 18.2 7 10 12.6 1.8 7Z" fill="#ffdf00"/><circle cx="10" cy="7" r="3.45" fill="#002776"/><path d="M6.62 6.35c2.3-.42 4.85.08 6.78 1.47" fill="none" stroke="#fff" stroke-width=".62"/></svg>`;

const usFlag = (width) => {
  const stripes = [0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${((i * 14) / 13).toFixed(3)}" width="20" height="${(14 / 13).toFixed(3)}" fill="#b22234"/>`).join("");
  return `<svg width="${width}" height="${Math.round((width * 14) / 20)}" viewBox="0 0 20 14" role="img" aria-label="Bandeira dos Estados Unidos"><clipPath id="us-flag"><rect width="20" height="14" rx="1.6"/></clipPath><g clip-path="url(#us-flag)"><rect width="20" height="14" fill="#fff"/>${stripes}<rect width="8.4" height="${((14 * 7) / 13).toFixed(3)}" fill="#3c3b6e"/></g></svg>`;
};

/* The docs and the package pages are in Portuguese only: the flag shows PT, and English goes to /en/. */
function languagePicker() {
  return `<div class="lang-picker"><button type="button" class="lang-button" data-lang-toggle aria-label="Idioma: Português" aria-haspopup="menu" aria-expanded="false">${flag(20)}<span>PT</span>${icon(ChevronDown, 14)}</button><div class="lang-menu" role="menu" hidden><button type="button" role="menuitemradio" aria-checked="true" data-lang="pt">${flag(22)}Português${icon(Check, 15)}</button><button type="button" role="menuitemradio" aria-checked="false" data-lang="en">${usFlag(22)}English</button></div></div>`;
}

const DISCORD = "https://discord.gg/EQHv5rhUmX";
const GITHUB = "https://github.com/jabulang/jabu";
const COLUMNS = [
  ["Linguagem", [["/docs/comecando/", "Começando"], ["/docs/", "Documentação"], ["/pt/#exemplos", "Exemplos"], ["/docs/guias/desempenho/", "Desempenho"]]],
  ["Ecossistema", [["/marketplace/", "Pacotes"], ["/docs/guias/editores/", "Editores e VS Code"], ["/docs/guias/deploy/", "Deploy e Docker"], [`${GITHUB}/releases`, "Versões"]]],
  ["Comunidade", [[DISCORD, "Discord"], [GITHUB, "GitHub"], ["/docs/guias/pacotes/", "Publicar um pacote"], [`${GITHUB}/blob/main/CHANGELOG.md`, "O que mudou"]]],
];

// The footer, the same as the one on the home page (Footer in src/components/Sections.tsx).
export function footer() {
  const columns = COLUMNS.map(([title, links]) =>
    `<div><h3>${title}</h3><ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul></div>`).join("");
  const heart = icon(Heart, 15).replace("<svg", '<svg class="footer-heart"');
  return `    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <a href="/pt/" class="footer-logo" aria-label="Jabu, ir para o início"><img class="for-dark" src="/logo.svg" alt="Jabu" width="84" height="39" /><img class="for-light" src="/logo-claro.svg" alt="Jabu" width="84" height="39" /></a>
          <p>Uma linguagem simples de ler que vira um executável nativo.</p>
          <div class="footer-social"><a href="${DISCORD}" aria-label="Discord da Jabu">${brand(siDiscord.path, "Discord")}</a><a href="${GITHUB}" aria-label="Jabu no GitHub">${brand(siGithub.path, "GitHub")}</a><span class="footer-flag">${flag(22)} Feita no Brasil</span></div>
        </div>
        <nav class="footer-columns" aria-label="Rodapé">${columns}</nav>
      </div>
      <div class="footer-bottom"><span>Open source, licença MIT</span><a class="footer-made" href="https://vinipires.dev">Feito com ${heart} por vinipires.dev</a></div>
    </footer>`;
}

// The <link> and <script> tags Vite wrote for the home page: the docs only need its CSS.
export async function cssFromHome(OUT) {
  const home = await readFile(join(OUT, "index.html"), "utf8");
  const links = home.match(/<link[^>]+rel="stylesheet"[^>]*>/g) ?? [];
  if (links.length === 0) throw new Error("could not find the CSS in dist/index.html (run vite build first)");
  return links.map((link) => `    ${link}`).join("\n");
}
