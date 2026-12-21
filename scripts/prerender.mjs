import { copyFile, readFile, writeFile } from "node:fs/promises";
import { renderPage } from "../server/render.mjs";

// Keep the empty page so the server can render it again when a new version comes out.
await copyFile("dist/index.html", "dist-server/template.html");

const { page, release } = await renderPage(await readFile("dist-server/template.html", "utf8"));
await writeFile("dist/index.html", page);
console.log(`prerendered dist/index.html${release ? ` with version ${release.version}` : ""}`);
