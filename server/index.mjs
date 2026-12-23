// Serves the built site (dist/). Run `npm run build` first, then `npm start`.
//
// - "/" sends you to "/pt/" or "/en/", by the language you picked or your browser's.
// - "/docs/texto" sends you to "/docs/texto/", where the page is.
// - An address that does not exist gets dist/404.html, with status 404.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { buildMarketplace } from "../scripts/marketplace.mjs";

const PORT = Number(process.env.PORT) || 8080;
const ROOT = fileURLToPath(new URL("../dist/", import.meta.url));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".sh": "text/plain; charset=utf-8",
  ".ps1": "text/plain; charset=utf-8",
};
const COMPRESS = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".xml", ".txt", ".sh", ".ps1"]);
const cache = new Map();

// The file for a path, or null. Only files inside dist/.
async function load(path) {
  if (cache.has(path)) return cache.get(path);
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT) || file.includes(`${sep}.`)) return null;
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return null;
  const body = await readFile(file);
  const type = extname(file);
  const entry = {
    body,
    gzip: COMPRESS.has(type) && body.length > 1024 ? gzipSync(body) : null,
    type: TYPES[type] ?? "application/octet-stream",
    immutable: path.startsWith("/assets/"),
  };
  cache.set(path, entry);
  return entry;
}

function send(request, response, status, entry, extra = {}) {
  const headers = {
    "Content-Type": entry.type,
    "Cache-Control": entry.immutable ? "public, max-age=31536000, immutable" : "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    Vary: "Accept-Encoding",
    ...extra,
  };
  let body = entry.body;
  if (entry.gzip && /\bgzip\b/.test(request.headers["accept-encoding"] ?? "")) {
    body = entry.gzip;
    headers["Content-Encoding"] = "gzip";
  }
  headers["Content-Length"] = body.length;
  response.writeHead(status, headers);
  response.end(request.method === "HEAD" ? undefined : body);
}

// The package pages are made again every 30 minutes, so a package accepted in
// github.com/jabulang/packages shows up here without a new deploy.
const REFRESH = 30 * 60 * 1000;
async function refreshPackages() {
  try {
    const names = await buildMarketplace(ROOT);
    for (const key of cache.keys()) {
      if (/^\/(marketplace|package)\/|^\/(sitemap-packages\.xml|packages\.json)$/.test(key)) cache.delete(key);
    }
    console.log(`pacotes: ${names.length} (${names.join(", ")})`);
  } catch (error) {
    console.error(`pacotes: não deu pra ler o registro, fica a versão anterior (${error.message})`);
  }
}
refreshPackages();
setInterval(refreshPackages, REFRESH).unref();

// The cookie "jabu-lang" (set by the flag in the navbar) wins; then Accept-Language: Portuguese
// goes to /pt/, anything else to /en/. Without the header at all, it's /pt/.
function pickLang(request) {
  const cookie = /(?:^|;\s*)jabu-lang=(pt|en)\b/.exec(request.headers.cookie ?? "");
  if (cookie) return cookie[1];
  const accepted = request.headers["accept-language"];
  if (!accepted) return "pt";
  const first = accepted
    .split(",")
    .map((part) => {
      const [tag, ...rest] = part.trim().toLowerCase().split(";");
      const q = Number(rest.find((r) => r.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { tag, q: Number.isFinite(q) ? q : 0 };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => b.q - a.q)
    .find((item) => item.tag.startsWith("pt") || item.tag.startsWith("en"));
  return first?.tag.startsWith("en") ? "en" : first ? "pt" : "en";
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let url;
  try {
    url = new URL(request.url ?? "/", "http://localhost");
    url.pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const path = url.pathname;

  // "/" goes to the home page in the language you picked last, or in your browser's language
  if (path === "/" || path === "/index.html") {
    const lang = pickLang(request);
    response
      .writeHead(302, { Location: `/${lang}/${url.search}`, "Cache-Control": "no-store", Vary: "Cookie, Accept-Language" })
      .end();
    return;
  }

  const entry = await load(path.endsWith("/") ? `${path}index.html` : path);
  if (entry) {
    send(request, response, 200, entry);
    return;
  }

  // "/packages", "/pacotes" e "/package/" levam pra lista
  if (/^\/(packages|pacotes|package)\/?$/.test(path)) {
    response.writeHead(301, { Location: "/marketplace/" }).end();
    return;
  }

  // Links antigos: "/docs/std/http/" -> "/docs/jabu/http/"
  if (path.startsWith("/docs/std/")) {
    response.writeHead(301, { Location: `/docs/jabu/${encodeURI(path.slice(10))}${url.search}` }).end();
    return;
  }

  // "/docs/texto" -> "/docs/texto/"
  if (!path.endsWith("/") && (await load(`${path}/index.html`))) {
    response.writeHead(301, { Location: `${encodeURI(path)}/${url.search}` }).end();
    return;
  }

  const missing = await load("/404.html");
  if (missing) {
    send(request, response, 404, { ...missing, immutable: false }, { "Cache-Control": "no-cache" });
  } else {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Página não encontrada");
  }
});

server.listen(PORT, "0.0.0.0", () => console.log(`site da Jabu em http://localhost:${PORT}`));
