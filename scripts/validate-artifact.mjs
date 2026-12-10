import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pagePath = resolve(projectRoot, "public/index.html");
const manifestPath = resolve(projectRoot, "public/manifest.webmanifest");
const functionPath = resolve(projectRoot, "netlify/functions/news.mjs");

const [page, manifest, functionSource] = await Promise.all([
  readFile(pagePath, "utf8"),
  readFile(manifestPath, "utf8"),
  readFile(functionPath, "utf8"),
]);
const parsedManifest = JSON.parse(manifest);
assert.match(page, /<html lang="nl">/);
assert.match(page, /Verenigde Staten/);
assert.match(page, /Europa/);
assert.equal(parsedManifest.display, "standalone");
assert.match(functionSource, /getNews/);
assert.match(functionSource, /new Response/);

console.log("Netlify-website, PWA-manifest en functie zijn aanwezig en geldig.");
