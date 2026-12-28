import { createServer } from "node:http";
import { originalAssets, readOriginal } from "./original-source.mjs";
const files = new Map([
  ["/", { type: "text/html; charset=utf-8", body: readOriginal("index.html") }],
  ...originalAssets.map((path) => [
    `/${path}`,
    { type: "image/png", body: readOriginal(path) },
  ]),
]);

createServer((request, response) => {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  if (path === "/favicon.ico") {
    response.writeHead(204).end();
    return;
  }
  const file = files.get(path);
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": file.type, "Cache-Control": "no-store" });
  response.end(file.body);
}).listen(4179, "127.0.0.1");
