// Copies the docs from the Jabu repository (../jabu/docs) into content/docs.
//
//   npm run docs:sync
//
// The site builds from content/docs, so the Discloud does not need the other repository.
import { cp, rm, stat } from "node:fs/promises";

const from = new URL("../../jabu/docs/", import.meta.url);
const to = new URL("../content/docs/", import.meta.url);

const found = await stat(from).catch(() => null);
if (!found?.isDirectory()) {
  console.error("could not find ../jabu/docs next to this folder");
  process.exit(1);
}
await rm(to, { recursive: true, force: true });
await cp(from, to, { recursive: true });
console.log("copied ../jabu/docs to content/docs");
