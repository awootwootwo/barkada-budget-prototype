// Local-only preview of the exact public package; never serves the project root.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
require('./verify.cjs');
const files = new Set(require('./manifest.json').map(item => item.path));
const types = { '.json': 'application/json; charset=utf-8', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.apk': 'application/vnd.android.package-archive' };
const server = http.createServer((req, res) => {
  let name;
  try { name = new URL(req.url, 'http://localhost').pathname.slice(1); }
  catch { res.writeHead(400); res.end(); return; }
  if (!name || name.endsWith('/')) name += 'index.html';
  if (!['GET', 'HEAD'].includes(req.method) || !files.has(name)) {
    res.writeHead(404); res.end('Not found'); return;
  }
  fs.readFile(path.join(__dirname, 'public', name), (error, data) => {
    if (error) { res.writeHead(503); res.end('Preview unavailable'); return; }
    const headers = { 'Content-Type': types[path.extname(name)], 'Content-Length': data.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (name.endsWith('.apk')) headers['Content-Disposition'] = 'attachment; filename="' + path.basename(name) + '"';
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(4174, '127.0.0.1', () => console.log('Local preview only: http://127.0.0.1:4174 (Ctrl+C to stop)'));
