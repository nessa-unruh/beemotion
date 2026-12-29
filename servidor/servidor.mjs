// Servidor do site em produção. Sem dependências: só o Node.
// Entrega as páginas públicas e, com um link assinado pelo back-end, o instalador, que fica fora da pasta pública.
import { createServer } from 'node:http'; import { createReadStream, readdirSync, readFileSync, statSync } from 'node:fs'; import { extname, join, relative, sep } from 'node:path'; import { createPublicKey, verify } from 'node:crypto'; import { pipeline } from 'node:stream';
const { PORT = '3000', PUBLIC_API: API = '', SITE_URL = '', PASTA_PUBLICA = '/app/publico', PASTA_INSTALADOR = '/app/instalador' } = process.env;
if (!/^https?:\/\//.test(API) || !/^https?:\/\//.test(SITE_URL)) { console.error('Faltam PUBLIC_API e SITE_URL.'); process.exit(1); }
const site = new URL(SITE_URL), origemApi = new URL(API).origin;
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
const SEGURANCA = {
  'content-security-policy': `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' data: blob: ${origemApi}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`,
  'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

// A lista de arquivos é fechada na partida: só sai o que foi compilado, e nenhum caminho digitado chega ao disco.
const publicos = new Map();
for (const d of readdirSync(PASTA_PUBLICA, { recursive: true, withFileTypes: true })) if (d.isFile()) {
  const f = join(d.parentPath, d.name), u = `/${relative(PASTA_PUBLICA, f).split(sep).join('/')}`;
  if (u.endsWith('.br')) continue; const s = statSync(f); let br = null; try { br = readFileSync(`${f}.br`); } catch {}
  const item = { f, tam: s.size, br, tipo: TIPO[extname(f)] ?? 'application/octet-stream', fixo: u.startsWith('/arquivos/'), etag: `"${s.size.toString(36)}-${Math.trunc(s.mtimeMs).toString(36)}"` };
  publicos.set(u, item); if (u.endsWith('.html')) publicos.set(u === '/index.html' ? '/' : u.slice(0, -5), item);
}
let instalador = null; try { const i = JSON.parse(readFileSync(join(PASTA_INSTALADOR, 'instalador.json'), 'utf8')), f = join(PASTA_INSTALADOR, i.arquivo); if (statSync(f).size !== i.tamanho) throw new Error('tamanho diferente do esperado'); instalador = { ...i, f }; } catch (e) { console.warn('Sem instalador nesta imagem:', e.message); }

let chaves = [], lidas = 0, lendo = null;
const lerChaves = () => (lendo ??= fetch(`${API}/v1/chaves`, { signal: AbortSignal.timeout(8000) }).then(async (r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); chaves = (await r.json()).keys.filter((k) => k.crv === 'Ed25519'); lidas = Date.now(); }).finally(() => { lendo = null; }));
/** true se o link vale, false se não vale, null se não deu para conferir. */
async function linkVale(token, arquivo) {
  const p = token.split('.'); if (p.length !== 3 || token.length > 2000) return false; let c, d; try { [c, d] = p.slice(0, 2).map((x) => JSON.parse(Buffer.from(x, 'base64url'))); } catch { return false; }
  if (c?.alg !== 'EdDSA' || typeof c.kid !== 'string') return false; const achar = () => chaves.find((k) => k.kid === c.kid), idade = Date.now() - lidas;
  if (idade > 3_600_000 || (!achar() && idade > 30_000)) try { await lerChaves(); } catch (e) { console.warn('Não li as chaves do back-end:', e.message); if (!achar()) return null; }
  const k = achar(); if (!k) return false;
  if (!verify(null, Buffer.from(`${p[0]}.${p[1]}`), createPublicKey({ key: k, format: 'jwk' }), Buffer.from(p[2], 'base64url'))) return false;
  return d.iss === 'beemotion' && d.aud === 'beemotion-download' && d.arq === arquivo && typeof d.exp === 'number' && d.exp * 1000 > Date.now();
}

const aviso = (r, cod, titulo, texto, href, rotulo, cab = {}) => { const h = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${titulo} | Beemotion</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;box-sizing:border-box;background:#0d0d12;color:#f5f5f7;font:18px/1.5 system-ui,sans-serif;max-width:34rem;margin:auto}html{background:#0d0d12}h1{margin:0;font-size:2rem;line-height:1.15}p{margin:0}a{color:inherit}</style><h1>${titulo}</h1><p>${texto}</p><p><a href="${href}">${rotulo}</a></p></html>`;
  r.writeHead(cod, { ...SEGURANCA, 'content-type': TIPO['.html'], 'content-length': Buffer.byteLength(h), 'cache-control': 'no-store', ...cab }).end(r.req.method === 'HEAD' ? undefined : h); };
function enviar(q, r, f, tam, cab) {
  const base = { ...SEGURANCA, 'accept-ranges': 'bytes', ...cab }; let a = 0, z = tam - 1, cod = 200; const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? '');
  if (m && (m[1] || m[2]) && (!q.headers['if-range'] || q.headers['if-range'] === cab.etag)) {
    if (m[1]) { a = +m[1]; if (m[2]) z = Math.min(+m[2], z); } else a = Math.max(0, tam - +m[2]);
    if (a > z || a >= tam) return r.writeHead(416, { ...base, 'content-range': `bytes */${tam}` }).end(); cod = 206; base['content-range'] = `bytes ${a}-${z}/${tam}`;
  }
  r.writeHead(cod, { ...base, 'content-length': z - a + 1 }); if (q.method === 'HEAD') return r.end(); pipeline(createReadStream(f, { start: a, end: z }), r, () => {});
}

const servidor = createServer(async (q, r) => { try {
  let u; try { u = new URL(q.url, 'http://x'); u.caminho = decodeURIComponent(u.pathname); } catch { return r.writeHead(400).end(); }
  if (u.caminho === '/saude') return r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ ok: true, instalador: instalador?.versao ?? null }));
  if (q.method !== 'GET' && q.method !== 'HEAD') return r.writeHead(405, { allow: 'GET, HEAD' }).end();
  const host = (q.headers.host ?? '').toLowerCase().replace(/:\d+$/, ''), nosso = host === site.hostname, proto = String(q.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  if (host === `www.${site.hostname}` || (nosso && site.protocol === 'https:' && proto === 'http')) return r.writeHead(301, { location: site.origin + q.url.replace(/^\/+/, '/') }).end();
  if (nosso && proto === 'https') r.setHeader('strict-transport-security', 'max-age=2592000'); if (!nosso) r.setHeader('x-robots-tag', 'noindex');
  if (u.caminho.startsWith('/baixar/')) {
    const nome = u.caminho.slice(8), vale = await linkVale(u.searchParams.get('t') ?? '', nome);
    if (vale === null) return aviso(r, 503, 'Não deu para conferir o seu link', 'Espere um minuto e tente de novo. A sua compra não muda.', '/conta.html', 'Voltar para a minha conta', { 'retry-after': '60' });
    if (!vale) return aviso(r, 403, 'Este link não vale mais', 'O link do instalador vale por 30 minutos. Entre na sua conta e baixe de novo.', '/conta.html', 'Entrar na minha conta');
    if (nome !== instalador?.arquivo) return aviso(r, 404, 'Esta versão não está mais aqui', 'Entre na sua conta para baixar a versão atual.', '/conta.html', 'Entrar na minha conta');
    return enviar(q, r, instalador.f, instalador.tamanho, { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${instalador.arquivo}"`, 'cache-control': 'private, no-store', etag: `"${instalador.sha512.slice(0, 32)}"` });
  }
  if (u.caminho === '/admin/') return r.writeHead(301, { location: '/admin' }).end();
  const admin = /^\/admin(\.html|\/|$)/.test(u.caminho); if (admin) r.setHeader('x-robots-tag', 'noindex, nofollow');
  const p = publicos.get(u.caminho); if (!p) return aviso(r, 404, 'Página não encontrada', 'O endereço mudou ou foi digitado errado.', '/', 'Ir para o início');
  const cab = { 'content-type': p.tipo, etag: p.etag, 'cache-control': p.fixo ? 'public, max-age=31536000, immutable' : admin || p.tipo.startsWith('text/html') ? 'no-cache' : 'public, max-age=3600' };
  if (q.headers['if-none-match'] === p.etag) return r.writeHead(304, { ...SEGURANCA, ...cab }).end();
  if (p.br && /\bbr\b/.test(q.headers['accept-encoding'] ?? '')) return r.writeHead(200, { ...SEGURANCA, ...cab, vary: 'accept-encoding', 'content-encoding': 'br', 'content-length': p.br.length }).end(q.method === 'HEAD' ? undefined : p.br);
  return enviar(q, r, p.f, p.tam, p.br ? { ...cab, vary: 'accept-encoding' } : cab);
} catch (e) { console.error('Erro ao responder:', e.message); if (!r.headersSent) r.writeHead(500); r.end(); } });
servidor.requestTimeout = 30_000; servidor.listen(+PORT, '0.0.0.0', () => console.log(`Site no ar na porta ${PORT}. Instalador: ${instalador?.versao ?? 'nenhum'}.`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { servidor.close(() => process.exit(0)); servidor.closeIdleConnections(); setTimeout(() => process.exit(0), 8000).unref(); });
