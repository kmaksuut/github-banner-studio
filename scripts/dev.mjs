#!/usr/bin/env node
/**
 * Lightweight zero-dependency local dev server with auto-rebuild on src/ changes.
 * Usage: npm run dev
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileStandaloneHtml } from "./build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "github-banner-studio.html");
const PORT = Number(process.env.PORT) || 4179;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

function rebuild() {
  try {
    const html = compileStandaloneHtml();
    fs.writeFileSync(outPath, html, "utf8");
    console.log(`[${new Date().toLocaleTimeString()}] Rebuilt github-banner-studio.html`);
  } catch (err) {
    console.error("Build error:", err.message);
  }
}

rebuild();

let timer;
fs.watch(path.join(rootDir, "src"), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(rebuild, 80);
});

const server = http.createServer((req, res) => {
  const reqPath = (req.url || "/").split("?")[0];
  const rel = reqPath === "/" ? "github-banner-studio.html" : reqPath.replace(/^\/+/, "");
  const full = path.resolve(rootDir, rel);
  if (!full.startsWith(rootDir)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  fs.readFile(full, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not Found");
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`GitHub Banner Studio dev server running at http://127.0.0.1:${PORT}/github-banner-studio.html`);
});
