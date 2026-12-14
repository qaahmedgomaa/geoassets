// Static server for the T-20 map check. Default CSP = the approved CSP for the OSM basemap (technical-spec 7, D-81).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./dist', import.meta.url));
const csp = process.argv[2] ?? "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://tile.openstreetmap.org; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pbf': 'application/x-protobuf' };
createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, ''); if (path === '.' || path === '') path = 'index.html';
  try {
    const body = await readFile(join(root, path || 'index.html'));
    // Same Referrer-Policy as the app (SecurityHeadersMiddleware, BUG-02 #61); map-check.spec.ts compares both.
    res.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream', 'Referrer-Policy': 'strict-origin', ...(csp ? { 'Content-Security-Policy': csp } : {}) });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(5099, () => console.log('ready 5099'));
