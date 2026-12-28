// Servidor estático local com política de segurança rígida, a mesma recomendada para a hospedagem.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain', '.xml': 'application/xml' };
export const CSP = (api = '') => `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' data: blob: ${api}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
export const servir = (pasta, porta, api) => new Promise((ok) => { const s = createServer(async (q, r) => {
  let c = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (c.endsWith('/')) c += 'index.html'; else if (!extname(c)) c += '.html';
  try { const b = await readFile(join(pasta, c)), h = { 'content-type': TIPO[extname(c)] ?? 'application/octet-stream', 'content-security-policy': CSP(api), 'accept-ranges': 'bytes' }; const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? '');
    if (m) { const a = +m[1], z = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${b.length}` }).end(b.subarray(a, z + 1)); } else r.writeHead(200, h).end(b); } catch { r.writeHead(404).end('404'); }
}).listen(porta, '127.0.0.1', () => ok(s)); });
if (process.argv[1].endsWith('servir.mjs')) { await servir(process.argv[2] ?? 'dist', 4400); console.log('http://127.0.0.1:4400'); }
