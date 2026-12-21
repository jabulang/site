import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { readTemplate, renderPage } from "./render.mjs";

const PORT = Number(process.env.PORT) || 8080;
const HOST = "0.0.0.0";
const ROOT = fileURLToPath(new URL("../dist/", import.meta.url));
const REFRESH = 60 * 60 * 1000; // look for a new Jabu release every hour

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".sh": "text/plain; charset=utf-8",
  ".ps1": "text/plain; charset=utf-8",
};
const COMPRESS = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".xml", ".txt", ".sh", ".ps1"]);

let home = await readFile(join(ROOT, "index.html"), "utf8");
const cache = new Map();

async function refreshHome() {
  try {
    const { page, release } = await renderPage(await readTemplate());
    if (page !== home) {
      home = page;
      cache.delete("/index.html");
      console.log(`page updated${release ? ` to version ${release.version}` : ""}`);
    }
  } catch (error) {
    console.error(`could not update the page: ${error.message}`);
  }
}

async function load(path) {
  if (cache.has(path)) return cache.get(path);
  let body;
  if (path === "/index.html") {
    body = Buffer.from(home);
  } else {
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT) || file.includes(`${sep}.`)) return null;
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) return null;
    body = await readFile(file);
  }
  const type = extname(path);
  const entry = {
    body,
    gzip: COMPRESS.has(type) && body.length > 1024 ? gzipSync(body) : null,
    type: TYPES[type] ?? "application/octet-stream",
    immutable: path.startsWith("/assets/"),
  };
  cache.set(path, entry);
  return entry;
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let path;
  try {
    path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (path.endsWith("/")) path += "index.html";

  let entry = await load(path);
  let status = 200;
  if (!entry) {
    entry = await load("/index.html");
    status = 404;
  }

  const headers = {
    "Content-Type": entry.type,
    "Cache-Control": entry.immutable ? "public, max-age=31536000, immutable" : "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    Vary: "Accept-Encoding",
  };
  let body = entry.body;
  if (entry.gzip && /\bgzip\b/.test(request.headers["accept-encoding"] ?? "")) {
    body = entry.gzip;
    headers["Content-Encoding"] = "gzip";
  }
  headers["Content-Length"] = body.length;
  response.writeHead(status, headers);
  response.end(request.method === "HEAD" ? undefined : body);
});

server.listen(PORT, HOST, () => console.log(`jabu site on http://${HOST}:${PORT}`));
setInterval(refreshHome, REFRESH).unref();
