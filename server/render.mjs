import { readFile } from "node:fs/promises";

const RELEASE_API = "https://api.github.com/repos/jabulang/jabu/releases/latest";

export async function latestRelease() {
  try {
    const response = await fetch(RELEASE_API, {
      headers: { "User-Agent": "jabu-site" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return { version: String(data.tag_name).replace(/^v/, ""), url: String(data.html_url) };
  } catch {
    return null;
  }
}

// Fills the empty root of the Vite page with the rendered app and the release it used.
export async function renderPage(template) {
  const { render } = await import(new URL("../dist-server/entry-server.js", import.meta.url).href);
  const release = await latestRelease();
  const data = release
    ? `<script id="release-data" type="application/json">${JSON.stringify(release)}</script>`
    : "";
  const page = template.replace('<div id="root"></div>', `<div id="root">${render(release)}</div>${data}`);
  if (page === template) throw new Error("could not find the root element in the page");
  return { page, release };
}

export function readTemplate() {
  return readFile(new URL("../dist-server/template.html", import.meta.url), "utf8");
}
