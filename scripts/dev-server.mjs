// Minimal static file server for local development only. Production is served
// by nginx (see Dockerfile). Zero dependencies: Node's built-in http + fs.
//
// Security note: this is a dev convenience, not a hardened server. It resolves
// every request inside the project root and refuses any path that escapes it,
// but it is not intended to face an untrusted network. Use the container for
// anything beyond `localhost`.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { normalize, join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 8080;
const host = process.env.HOST || '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    // Resolve inside root and reject traversal.
    const filePath = normalize(join(root, pathname));
    if (filePath !== root && !filePath.startsWith(root + '/')) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': TYPES[extname(filePath)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

server.listen(port, host, () => {
  console.log(`Scrucky dev server: http://${host}:${port}`);
});
