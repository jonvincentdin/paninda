/* global __dirname */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Local static-export preview only; no deployment or application API is provided.
const root = path.resolve(
  __dirname,
  '..',
  process.env.PANINDA_PREVIEW_ROOT || 'dist',
);
const port = Number(process.env.PANINDA_PREVIEW_PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const server = http.createServer((request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, 'http://localhost').pathname,
    );
    const base = path.resolve(root, `.${pathname}`);
    if (base !== root && !base.startsWith(root + path.sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const candidates = [base, `${base}.html`, path.join(base, 'index.html')];
    const file = candidates.find(
      (candidate) =>
        fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
    );
    const fallback = path.join(root, '+not-found.html');
    const target =
      file ||
      (!path.extname(pathname) && fs.existsSync(fallback) ? fallback : null);
    if (!target) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(file ? 200 : 404, {
      'Content-Type': types[path.extname(target)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    fs.createReadStream(target).pipe(response);
  } catch {
    response.writeHead(400).end('Invalid request');
  }
});
server.listen(port, '127.0.0.1', () =>
  console.log(`Paninda web preview: http://127.0.0.1:${port}`),
);
