// Fake API and web server for SlowShop. No packages needed.
//   node api/server.mjs                         API only, for `npm start`
//   node api/server.mjs --app=<folder> --port=  also serves a production build
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { answer } from './shop.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const port = Number(args.port ?? 3000);
const app = args.app;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
};
const zipped = new Map();
let stats = {};

function sendJson(req, res, body) {
  const zip = gzipSync(JSON.stringify(body ?? { error: 'Not found' }));
  res.writeHead(body === undefined ? 404 : 200, {
    'Content-Type': 'application/json',
    'Content-Encoding': 'gzip',
    'Cache-Control': 'no-store',
    'Content-Length': zip.length,
  });
  res.end(zip);
}

function sendFile(res, path) {
  const base = join(process.cwd(), app);
  let file = normalize(join(base, path));
  if (!file.startsWith(normalize(base))) return res.writeHead(403).end();
  if (!existsSync(file) || !statSync(file).isFile()) {
    if (extname(path)) return res.writeHead(404).end();
    file = join(base, 'index.html');
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'Cache-Control': file.endsWith('index.html') ? 'no-cache' : 'max-age=3600',
  };
  if (type.startsWith('image/jpeg')) {
    res.writeHead(200, { ...headers, 'Content-Length': statSync(file).size });
    return createReadStream(file).pipe(res);
  }
  if (!zipped.has(file)) zipped.set(file, gzipSync(readFileSync(file)));
  const zip = zipped.get(file);
  res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': zip.length });
  res.end(zip);
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    if (app) return sendFile(res, decodeURIComponent(url.pathname));
    return res.writeHead(404).end();
  }
  if (url.pathname === '/api/stats' && req.method === 'DELETE') {
    stats = {};
    return res.writeHead(204).end();
  }
  const name = url.pathname.split('/')[2];
  if (name === 'stats') return sendJson(req, res, stats);
  stats[name] = (stats[name] ?? 0) + 1;
  const parts = [];
  req
    .on('data', (part) => parts.push(part))
    .on('end', () => {
      const sent = parts.length ? JSON.parse(Buffer.concat(parts).toString()) : undefined;
      const { body, delay } = answer(req.method, url.pathname, url.searchParams, sent);
      const timer = setTimeout(() => sendJson(req, res, body), delay);
      res.on('close', () => clearTimeout(timer)); // The browser cancelled the request.
    });
}).listen(port, 'localhost', () => console.log(`SlowShop server on http://localhost:${port}`));
