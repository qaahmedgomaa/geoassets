/*
  GeoAssets — serve the Phase 02 prototype to a phone on the same Wi-Fi (visual review, VR-03).
  No dependencies (Node.js only). Serves ONLY the files in docs/02-product-design/prototype/, read-only.

  Run:   node docs/02-product-design/tools/serve-prototype.js [port]      (default port 8080)
  Then:  on the phone (same Wi-Fi), open one of the printed http://<this-PC-IP>:<port>/ addresses.
  Stop:  Ctrl+C.

  Notes
  - Windows asks once whether Node.js may accept connections: allow it on **Private** networks only.
  - Plain http on the local network: the camera input works (file input with capture), but "My location"
    (geolocation) needs HTTPS in browsers, so it will report that the location is not available — expected here.
  - Use it only on a trusted network, and stop it after the review.
*/
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', 'prototype');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }   // never outside prototype/
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat()
    .filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('GeoAssets prototype is served from ' + ROOT);
  console.log('On this PC:   http://localhost:' + PORT + '/');
  ips.forEach(ip => console.log('On the phone: http://' + ip + ':' + PORT + '/'));
  console.log('Press Ctrl+C to stop.');
});
