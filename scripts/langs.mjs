// Makes dist/pt/index.html and dist/en/index.html from the page Vite built: the same app, with the
// <head> in each language. The app reads the language from the address (src/i18n.tsx), and
// server/index.mjs sends "/" to one of them.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../dist/", import.meta.url));
const SITE = "https://jabu.vinipires.dev";

const heads = {
  pt: {
    html: "pt-BR",
    locale: "pt_BR",
    title: "Jabu: linguagem de programação compilada, simples e rápida",
    description: "Jabu é uma linguagem de programação brasileira, compilada, simples de ler e rápida de rodar. Instale com um comando no Windows, Linux ou Mac e transforme seu código em um programa nativo.",
    ogTitle: "Jabu: linguagem de programação brasileira",
    ogDescription: "Linguagem de programação brasileira, compilada, simples de ler e rápida de rodar. Instale com um comando no Windows, Linux ou Mac.",
    twitterDescription: "Linguagem de programação brasileira, compilada, simples de ler e rápida de rodar.",
    imageAlt: "Logo da Jabu ao lado de um programa curto escrito em Jabu",
  },
  en: {
    html: "en",
    locale: "en_US",
    title: "Jabu: a compiled programming language, simple and fast",
    description: "Jabu is a programming language from Brazil: compiled, simple to read and fast to run. Install it with one command on Windows, Linux or Mac and turn your code into a native program.",
    ogTitle: "Jabu: a programming language from Brazil",
    ogDescription: "A programming language from Brazil: compiled, simple to read and fast to run. Install it with one command on Windows, Linux or Mac.",
    twitterDescription: "A programming language from Brazil: compiled, simple to read and fast to run.",
    imageAlt: "The Jabu logo next to a short program written in Jabu",
  },
};

const attr = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function swap(page, pattern, value) {
  if (!pattern.test(page)) throw new Error(`langs: could not find ${pattern} in dist/index.html`);
  return page.replace(pattern, value);
}

const template = await readFile(join(OUT, "index.html"), "utf8");
const alternates = [
  `<link rel="alternate" hreflang="pt-BR" href="${SITE}/pt/" />`,
  `<link rel="alternate" hreflang="en" href="${SITE}/en/" />`,
  `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
].join("\n    ");

for (const [lang, h] of Object.entries(heads)) {
  const url = `${SITE}/${lang}/`;
  let page = template;
  page = swap(page, /<html lang="[^"]*">/, `<html lang="${h.html}">`);
  page = swap(page, /<title>[^<]*<\/title>/, `<title>${h.title}</title>`);
  page = swap(page, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${attr(h.description)}" />`);
  page = swap(page, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />\n    ${alternates}`);
  page = swap(page, /<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${h.locale}" />`);
  page = swap(page, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  page = swap(page, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${attr(h.ogTitle)}" />`);
  page = swap(page, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${attr(h.ogDescription)}" />`);
  page = swap(page, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${attr(h.imageAlt)}" />`);
  page = swap(page, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${attr(h.ogTitle)}" />`);
  page = swap(page, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${attr(h.twitterDescription)}" />`);
  page = page.replace(/"inLanguage": "[^"]*"/, `"inLanguage": "${h.html}"`);
  await mkdir(join(OUT, lang), { recursive: true });
  await writeFile(join(OUT, lang, "index.html"), page);
}
console.log("langs: dist/pt/index.html and dist/en/index.html");
