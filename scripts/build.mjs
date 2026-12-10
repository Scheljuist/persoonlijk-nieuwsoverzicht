import {readFile, writeFile, mkdir} from "node:fs/promises";
import {resolve, dirname} from "node:path";
import {fileURLToPath} from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(resolve(root, "worker/index.js"), "utf8");
const marker = "const PAGE = `";
const start = source.indexOf(marker);
if (start < 0) throw new Error("De HTML-pagina is niet gevonden in worker/index.js.");
const contentStart = start + marker.length;
const end = source.indexOf("`;", contentStart);
if (end < 0) throw new Error("Het einde van de HTML-pagina is niet gevonden.");
const html = source.slice(contentStart, end);
const output = resolve(root, "public/index.html");
await mkdir(dirname(output), {recursive:true});
await writeFile(output, html);
console.log(`Website klaargezet in ${output}`);
