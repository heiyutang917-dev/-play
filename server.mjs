import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { execFile } from "node:child_process";
import { parseEnv } from "node:util";
import { scenarioResponse } from "./api/scenario.js";

const env = fileURLToPath(new URL(".env", import.meta.url));
const publicDir = fileURLToPath(new URL("public/", import.meta.url));
const port = Number(process.env.PORT || 4318);
const contentTypes = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

async function currentSecret() {
  const injected = process.env.ZHIHU_ACCESS_SECRET?.trim();
  if (injected) return injected;
  const contents = await readFile(env, "utf8").catch(error => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  return parseEnv(contents.replace(/^\uFEFF/, "")).ZHIHU_ACCESS_SECRET?.trim() ?? "";
}

async function handle(request, response) {
  const url = new URL(request.url, "http://127.0.0.1");
  if (url.pathname === "/api/scenario") {
    const init = { method: request.method, headers: request.headers };
    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = Readable.toWeb(request);
      init.duplex = "half";
    }
    const result = await scenarioResponse(new Request(url, init), await currentSecret());
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(Buffer.from(await result.arrayBuffer()));
    return;
  }
  const pathname = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const file = resolve(publicDir, "." + pathname);
  const side = relative(publicDir, file);
  const type = contentTypes[extname(file)];
  if (!type || side === ".." || side.startsWith(".." + sep) || !["GET", "HEAD"].includes(request.method)) {
    response.writeHead(404).end();
    return;
  }
  const bytes = await readFile(file).catch(error => {
    if (error.code === "ENOENT" || error.code === "EISDIR") return null;
    throw error;
  });
  if (!bytes) { response.writeHead(404).end(); return; }
  response.writeHead(200, { "Content-Type": type + (type === "image/svg+xml" ? "" : "; charset=utf-8"), "X-Content-Type-Options": "nosniff" });
  response.end(request.method === "HEAD" ? undefined : bytes);
}

createServer((request, response) => {
  handle(request, response).catch(() => {
    if (!response.headersSent) response.writeHead(500);
    response.end("Unable to complete this request.");
  });
}).listen(port, "127.0.0.1", () => {
  const url = "http://127.0.0.1:" + port;
  console.log("Career Play: " + url);
  if (process.argv.includes("--open") && process.platform === "win32") {
    execFile("rundll32.exe", ["url.dll,FileProtocolHandler", url], { windowsHide: true }, () => {});
  }
});
