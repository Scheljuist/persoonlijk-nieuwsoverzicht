import {createServer} from "node:http";
import worker from "../dist/server/index.js";

const port = Number(process.env.PORT ?? 8787);
const server = createServer(async (incoming, outgoing) => {
  try {
    const url = `http://${incoming.headers.host ?? `127.0.0.1:${port}`}${incoming.url ?? "/"}`;
    const request = new Request(url, {method:incoming.method ?? "GET", headers:incoming.headers});
    const response = await worker.fetch(request);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500, {"content-type":"text/plain; charset=utf-8"});
    outgoing.end("Lokale preview kon niet worden geladen.");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Lokale proefversie: http://127.0.0.1:${port}`);
});
