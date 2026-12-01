// Tiny static server for the panel dev pages. Serves the integration folder and maps the addresses of
// Home Assistant: /eatfresh/... to dev/index.html (old panel), /eatfresh-neu/... to dev/app.html (new interface,
// 1.0.0), /eatfresh_static/... to the folder Home Assistant serves the panel files and fonts from.
// Usage: npm run serve   (then open http://127.0.0.1:5180/eatfresh or /eatfresh-neu, cards: /cards)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
};

/** The file of the integration folder an address stands for. */
export function fileFor(path) {
  if (path === "/" || path === "/eatfresh" || path.startsWith("/eatfresh/")) return "/frontend/dev/index.html";
  if (path === "/eatfresh-neu" || path.startsWith("/eatfresh-neu/")) return "/frontend/dev/app.html";
  if (path === "/cards") return "/frontend/dev/cards.html";
  if (path.startsWith("/eatfresh_static/")) return `/custom_components/eatfresh/frontend/${path.slice("/eatfresh_static/".length)}`;
  return path;
}

/**
 * Starts the server. `other` may answer an address with a file outside the integration folder (an absolute
 * path) before the usual mapping is asked; it returns null for everything else.
 */
export function serveDev(port, other = () => null) {
  return createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    let file = other(path);
    if (!file) {
      file = normalize(join(root, fileFor(path)));
      if (!file.startsWith(root) || file.includes("node_modules")) {
        res.writeHead(403).end();
        return;
      }
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  }).listen(port, "127.0.0.1");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 5180);
  serveDev(port).on("listening", () => console.log(`EatFresh dev page: http://127.0.0.1:${port}/eatfresh (new interface: /eatfresh-neu)`));
}
