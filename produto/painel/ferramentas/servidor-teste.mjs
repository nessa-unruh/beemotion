// Servidor simulado, só para desenvolver e testar o painel. O de verdade fica em produto/app.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { montarReceita } from '../vendor/motor/nucleo.js';
const [raiz = '/tmp/beemotion-teste', porta = '4860'] = process.argv.slice(2), V = path.join(raiz, 'videos'), DIST = new URL('../dist/', import.meta.url).pathname; fs.mkdirSync(V, { recursive: true });
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', wav: 'audio/wav', webm: 'audio/webm', mp4: 'video/mp4' };
const ouvintes = new Set(), json = (r, o, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
const ler = (f) => { try { return JSON.parse(fs.readFileSync(f)); } catch { return undefined; } }, lista = (d) => { try { return fs.readdirSync(d); } catch { return []; } };
const revDe = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 12);
fs.watch(V, { recursive: true }, (_, n) => { if (!n || n.endsWith('.tmp')) return; const p = n.split(path.sep), f = path.join(V, n); if (p.length < 2 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return; const d = `event: mudou\ndata: ${JSON.stringify({ video: p[0], caminho: p.slice(1).join('/'), rev: revDe(f) })}\n\n`; ouvintes.forEach((o) => o.write(d)); });
const abrir = (id) => { const d = path.join(V, id), r = {}; for (const n of ['pedido', 'roteiro', 'aprovacao', 'video', 'ajustes', 'notas', 'status', 'revisao']) { const j = ler(path.join(d, n + '.json')); if (j) r[n] = j; } r.imagensJson = ler(path.join(d, 'imagens.json')); r.imagens = lista(path.join(d, 'imagens')).map((x) => 'imagens/' + x); r.vozes = Object.fromEntries(lista(path.join(d, 'audio')).filter((x) => x.endsWith('.json')).map((x) => [x.slice(0, -5), ler(path.join(d, 'audio', x))])); r.saidas = lista(path.join(d, 'saida')); return r; };
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), corpo = async () => { const b = []; for await (const c of q) b.push(c); return Buffer.concat(b); };
  try {
    if (p === '/api/estado') return json(r, { versao: 'teste', pasta: raiz, chaveVoz: false });
    if (p === '/api/videos' && q.method === 'GET') return json(r, lista(V).map((id) => { const v = abrir(id); return { id, titulo: v.pedido?.titulo, etapa: v.saidas.length ? 'pronto' : v.video ? 'estudio' : v.aprovacao ? 'producao' : v.roteiro ? 'roteiro' : 'pedido', alteradoEm: fs.statSync(path.join(V, id)).mtime.toISOString() }; }));
    if (p === '/api/videos') { const j = JSON.parse(await corpo()), id = `2026-12-26-${j.titulo.normalize('NFD').replace(/[^\w ]/g, '').trim().toLowerCase().replace(/\s+/g, '-').slice(0, 30)}`; fs.mkdirSync(path.join(V, id), { recursive: true }); fs.writeFileSync(path.join(V, id, 'pedido.json'), JSON.stringify({ ...j, id })); return json(r, { id }); }
    if (p === '/api/eventos') { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); r.write(':\n\n'); ouvintes.add(r); q.on('close', () => ouvintes.delete(r)); return; }
    const m = /^\/api\/videos\/([^/]+)(?:\/(arquivo|montar|gravacao|voz\/estimar)(?:\/(.+))?)?$/.exec(p);
    if (m) { const d = path.join(V, m[1]); if (!fs.existsSync(d)) return json(r, { erro: 'Este vídeo não está na pasta.' }, 404); if (!m[2]) return json(r, abrir(m[1]));
      if (m[2] === 'montar') { const v = abrir(m[1]); fs.writeFileSync(path.join(d, 'video.json'), JSON.stringify(montarReceita({ pedido: v.pedido, roteiro: v.roteiro, vozes: v.vozes, imagens: v.imagens, personagens: ler(path.join(d, 'pontos.json')) }))); return json(r, {}); }
      if (m[2] === 'gravacao') { const j = JSON.parse(await corpo()); fs.writeFileSync(path.join(d, 'audio', j.cena + '.json'), JSON.stringify({ arquivo: j.arquivo, duracao: 2, texto: ler(path.join(d, 'roteiro.json')).cenas.find((c) => c.id === j.cena).fala, exato: false, palavras: [] })); return json(r, {}); }
      if (m[2] === 'voz/estimar') return json(r, { caracteres: 0, novas: [], reaproveitadas: [] });
      const f = path.join(d, m[3]); if (!f.startsWith(d)) return json(r, { erro: 'Fora da pasta.' }, 403);
      if (q.method === 'PUT') { const b = await corpo(); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', b); fs.renameSync(f + '.tmp', f); return json(r, { rev: revDe(f) }); }
      if (!fs.existsSync(f)) return json(r, { erro: 'Arquivo não encontrado.' }, 404); r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] ?? 'application/octet-stream' }); return r.end(fs.readFileSync(f)); }
    if (p.startsWith('/api/')) return json(r, { erro: 'Rota não simulada.' }, 404);
    const f = path.join(DIST, p === '/' ? 'index.html' : p); if (!f.startsWith(DIST) || !fs.existsSync(f)) return json(r, {}, 404); r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(fs.readFileSync(f));
  } catch (e) { json(r, { erro: String(e.message) }, 500); }
}).listen(+porta, '127.0.0.1', () => console.log('Servidor de teste em http://127.0.0.1:' + porta));
