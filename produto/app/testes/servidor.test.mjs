import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execFile } from 'node:child_process';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beemotion ação ')), raiz = path.join(tmp, 'Estúdio da Zoé'), app = path.join(tmp, 'app'), cli = path.resolve(import.meta.dirname, '../ferramentas/beemotion.mjs');
process.env.BEEMOTION_CONFIG = path.join(tmp, 'config');
fs.mkdirSync(path.join(app, 'painel/assets'), { recursive: true });
fs.writeFileSync(path.join(app, 'painel/index.html'), '<!doctype html><html><head><meta name="sessao" content=""></head><body>painel</body></html>');
fs.writeFileSync(path.join(app, 'painel/assets/a.js'), 'export {}');

const CHAVE = 'chave_de_teste_0123456789'; let falso, cobradas = [], s, S;
const mp3 = path.join(tmp, 'fala.mp3'); execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=2', '-b:a', '128k', mp3]);
const { iniciar } = await import('../servidor/servidor.mjs');

const pedir = (rota, o = {}) => fetch(`http://127.0.0.1:${s.porta}${rota}`, { ...o, headers: { 'x-sessao': s.sessao, ...o.headers } });
const cru = (rota, headers, method = 'GET') => new Promise((ok, no) => http.request({ host: '127.0.0.1', port: s.porta, path: rota, method, headers }, (r) => { r.resume(); ok(r.statusCode); }).on('error', no).end());
const rodar = (...a) => new Promise((ok) => execFile(process.execPath, [cli, ...a], { env: { ...process.env, BEEMOTION_RAIZ: raiz, BEEMOTION_APP: app } }, (e, out, err) => ok({ cod: e ? e.code : 0, out, err, get j() { return JSON.parse(out); } })));

before(async () => {
  falso = http.createServer(async (q, r) => {
    const l = []; for await (const b of q) l.push(b); const fim = (c, d) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(d)); };
    if (q.headers['xi-api-key'] !== CHAVE) return fim(401, { detail: { status: 'invalid_api_key', message: 'Invalid API key' } });
    if (q.url.startsWith('/v2/voices')) return fim(200, { voices: [{ voice_id: 'en', name: 'Ann', labels: { language: 'en' } }, { voice_id: 'v1', name: 'Bia', labels: { gender: 'female' }, verified_languages: [{ language: 'pt', locale: 'pt-BR', accent: 'brazilian', preview_url: 'https://x/pt.mp3' }] }], has_more: false });
    if (q.url.startsWith('/v1/voices/')) return q.url.endsWith('/vozboa') ? fim(200, { voice_id: 'vozboa', name: 'Bia', category: 'premade' }) : fim(404, { detail: { status: 'voice_not_found' } });
    if (q.url.startsWith('/v1/user')) return fim(200, { tier: 'creator', character_count: 10, character_limit: 100 });
    const c = JSON.parse(Buffer.concat(l)), cs = [...c.text]; if (c.text.includes('SEMCREDITO')) return fim(401, { detail: { status: 'quota_exceeded', message: 'x' } });
    cobradas.push(c.text); fim(200, { audio_base64: fs.readFileSync(mp3).toString('base64'), alignment: { characters: cs, character_start_times_seconds: cs.map((_, i) => i * 0.05), character_end_times_seconds: cs.map((_, i) => (i + 1) * 0.05) } });
  });
  await new Promise((r) => falso.listen(0, '127.0.0.1', r)); process.env.BEEMOTION_ELEVENLABS = `http://127.0.0.1:${falso.address().port}`;
  s = await iniciar({ raiz, pastaApp: app, versao: 'teste', porta: 0, aviso: console.error }); S = s.sessao;
});
after(async () => { await s.fechar(); falso.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

let id;
test('barra sessão, Host e Origin errados', async () => {
  const h = `127.0.0.1:${s.porta}`;
  assert.equal(await cru('/api/estado', { host: h }), 401);
  assert.equal(await cru('/api/estado', { host: h, 'x-sessao': 'errada' }), 401);
  assert.equal(await cru('/api/estado', { host: 'mal.com', 'x-sessao': S }), 403);
  assert.equal(await cru('/api/estado', { host: h, 'x-sessao': S, origin: 'https://mal.com' }), 403);
  assert.equal(await cru('/api/estado', { host: h, 'x-sessao': S, origin: 'http://' + h }), 200);
  assert.equal(await cru('/', { host: h }), 403);
  assert.equal(await cru('/api/videos?s=' + S, { host: h }, 'POST'), 401); // ?s= só vale para leitura
});
test('entrega o painel com a sessão', async () => {
  const h = await (await fetch(s.url)).text(); assert.match(h, new RegExp(`name="sessao" content="${S}"`));
  assert.equal((await fetch(`http://127.0.0.1:${s.porta}/assets/a.js`)).status, 200);
  for (const p of ['/..%2f..%2fapp/x', '/assets/..%2f..%2f..%2fconfig/.env', '/%5c..%5cx']) assert.equal((await fetch(`http://127.0.0.1:${s.porta}${p}`)).status, 404);
});
test('cria vídeo com acento e nome repetido', async () => {
  const p = { titulo: 'A padaria às quatro', tema: 'x', duracaoMedia: 6, voz: { modo: 'elevenlabs', quem: [{ id: 'narrador', nome: 'N', voz: 'v1' }] } };
  const r = await pedir('/api/videos', { method: 'POST', body: JSON.stringify(p) }); assert.equal(r.status, 201); ({ id } = await r.json()); assert.match(id, /^\d{4}-\d\d-\d\d-a-padaria-as-quatro$/);
  assert.equal((await (await pedir('/api/videos', { method: 'POST', body: JSON.stringify(p) })).json()).id, id + '-2');
  assert.equal((await (await pedir('/api/videos')).json()).length, 2);
});
test('o painel só grava os arquivos dele', async () => {
  const por = (c, b = '{}', h) => pedir(`/api/videos/${id}/arquivo/${c}`, { method: 'PUT', body: b, headers: h }).then((r) => r.status);
  assert.equal(await por('ajustes.json', '{"versao":1,"valores":{}}'), 200);
  assert.equal(await por('ajustes.json', '{ruim'), 400); assert.equal(JSON.parse(fs.readFileSync(path.join(raiz, 'videos', id, 'ajustes.json'))).versao, 1);
  for (const c of ['video.json', 'roteiro.json', 'status.json', 'saida/x.exe', '..%2f..%2fx.json', 'imagens/..%2f..%2fx.png', 'imagens/a.png:x', 'saida/.cmd']) assert.ok([400, 403].includes(await por(c)), c);
  assert.equal(await por('ajustes.json', '{}', { 'if-match': 'velho' }), 412);
  assert.deepEqual(fs.readdirSync(path.join(raiz, 'videos', id)).filter((n) => n.startsWith('.~')), []);
});
test('não segue atalho para fora da pasta', async () => {
  fs.symlinkSync(tmp, path.join(raiz, 'videos', id, 'imagens', 'fora')); assert.equal((await pedir(`/api/videos/${id}/arquivo/imagens/fora/fala.mp3`)).status, 403); fs.rmSync(path.join(raiz, 'videos', id, 'imagens', 'fora'));
});
test('Range para vídeo e áudio', async () => {
  await pedir(`/api/videos/${id}/arquivo/saida/v.mp4`, { method: 'PUT', body: Buffer.from('0123456789') });
  const u = `/api/videos/${id}/arquivo/saida/v.mp4`, r = await pedir(u, { headers: { range: 'bytes=2-4' } }); assert.equal(r.status, 206); assert.equal(await r.text(), '234'); assert.equal(r.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal(await (await pedir(u, { headers: { range: 'bytes=-3' } })).text(), '789'); assert.equal((await pedir(u, { headers: { range: 'bytes=50-' } })).status, 416); fs.rmSync(path.join(raiz, 'videos', id, 'saida/v.mp4'));
});
test('avisa o painel quando o Claude grava', async () => {
  const c = new AbortController(), r = await fetch(`http://127.0.0.1:${s.porta}/api/eventos?s=${S}`, { signal: c.signal }), le = r.body.pipeThrough(new TextDecoderStream()).getReader(); await le.read();
  const roteiro = { versao: 1, revisao: 1, titulo: 'A padaria', cenas: [['c1', 'São quatro da manhã.'], ['c2', 'O padeiro, não.'], ['c3', '']].map(([i, fala]) => ({ id: i, fala, quem: 'narrador', linha: 'Olá', destaque: 'mundo', imagem: i === 'c1' ? 'relógio' : null, movimento: 'x', duracaoPrevista: 2 })) };
  fs.writeFileSync(path.join(raiz, 'videos', id, 'roteiro.json'), JSON.stringify(roteiro));
  let t = ''; while (!t.includes('roteiro.json')) t += (await le.read()).value; c.abort(); assert.match(t, /event: mudou/); assert.match(t, new RegExp(id));
});
test('chave: confere antes de gravar e nunca devolve', async () => {
  assert.equal((await pedir('/api/voz/chave', { method: 'POST', body: JSON.stringify({ chave: 'chave_errada_0123456789' }) })).status, 401);
  assert.equal((await pedir('/api/voz/chave', { method: 'POST', body: JSON.stringify({ chave: CHAVE + '\nX=1' }) })).status, 400);
  const r = await pedir('/api/voz/chave', { method: 'POST', body: JSON.stringify({ chave: CHAVE }) }); assert.equal(r.status, 200); assert.ok(!(await r.text()).includes(CHAVE));
  const env = path.join(tmp, 'config/.env'); assert.match(fs.readFileSync(env, 'utf8'), new RegExp(CHAVE)); if (process.platform !== 'win32') assert.equal(fs.statSync(env).mode & 0o777, 0o600);
  for (const u of ['/api/voz', '/api/estado']) assert.ok(!(await (await pedir(u)).text()).includes(CHAVE));
  const v = (await (await pedir('/api/voz/vozes')).json()).vozes; assert.equal(v[0].nome, 'Bia'); assert.equal(v[0].amostra, 'https://x/pt.mp3');
});
test('voz só depois da aprovação, e sem cobrar duas vezes', async () => {
  const gerar = (o = {}) => pedir(`/api/videos/${id}/voz`, { method: 'POST', body: JSON.stringify(o) });
  assert.equal((await (await gerar()).json()).codigo, 'roteiro_nao_aprovado'); assert.equal(cobradas.length, 0);
  await pedir(`/api/videos/${id}/arquivo/aprovacao.json`, { method: 'PUT', body: '{"versaoRoteiro":1,"aprovado":true}' });
  assert.deepEqual((await (await pedir(`/api/videos/${id}/voz/estimar`, { method: 'POST', body: '{}' })).json()).novas, ['c1', 'c2']);
  const [a, b] = await Promise.all([gerar(), gerar()]); assert.deepEqual([a.status, b.status].sort(), [200, 409]); assert.equal(cobradas.length, 2);
  await gerar(); assert.equal(cobradas.length, 2);
  const d = JSON.parse(fs.readFileSync(path.join(raiz, 'videos', id, 'audio/c1.json'))); assert.equal(d.exato, true); assert.deepEqual(d.palavras.map((p) => p.texto), ['São', 'quatro', 'da', 'manhã.']); assert.ok(Math.abs(d.duracao - 2) < 0.1);
  const arq = path.join(raiz, 'videos', id, 'roteiro.json'), ro = JSON.parse(fs.readFileSync(arq)), mudar = async (f, rev) => { ro.cenas[1].fala = f; ro.revisao = rev; fs.writeFileSync(arq, JSON.stringify(ro)); await pedir(`/api/videos/${id}/arquivo/aprovacao.json`, { method: 'PUT', body: JSON.stringify({ versaoRoteiro: rev, aprovado: true }) }); };
  await mudar('SEMCREDITO', 2); assert.equal((await (await gerar()).json()).codigo, 'quota_exceeded');
  await mudar('O padeiro, não.', 3); assert.equal((await gerar()).status, 200); assert.equal(cobradas.length, 2); // voltou ao texto antigo: usa o guardado
});
test('gravação própria', async () => {
  await pedir(`/api/videos/${id}/arquivo/audio/c2.mp3`, { method: 'PUT', body: fs.readFileSync(mp3) });
  const d = await (await pedir(`/api/videos/${id}/gravacao`, { method: 'POST', body: '{"cena":"c2","arquivo":"audio/c2.mp3"}' })).json();
  assert.equal(d.exato, false); assert.equal(d.palavras.length, 3); assert.ok(d.palavras.at(-1).ate <= d.duracao);
  await pedir(`/api/videos/${id}/arquivo/audio/c1.wav`, { method: 'PUT', body: 'lixo' }); assert.equal((await pedir(`/api/videos/${id}/gravacao`, { method: 'POST', body: '{"cena":"c1","arquivo":"audio/c1.wav"}' })).status, 422);
});
test('ferramenta: conferir, status e imagem', async () => {
  const v = path.join(raiz, 'videos', id); fs.writeFileSync(path.join(v, 'imagens.json'), JSON.stringify({ versao: 1, itens: [{ cena: 'c1', arquivo: 'imagens/c1.png', prompt: 'Relógio antigo, fundo verde liso', refazer: true }] }));
  let r = (await rodar('conferir', id)); assert.equal(r.cod, 0, r.out + r.err); assert.deepEqual(r.j.faltam.imagens, ['c1']); assert.equal(r.j.roteiro.aprovado, true);
  const jpg = path.join(tmp, 'baixada (1).jpg'); execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=green:s=1024x900', '-frames:v', '1', jpg]);
  r = (await rodar('imagem', id, 'c1', jpg)); assert.equal(r.j.gravada, 'imagens/c1.jpg'); assert.deepEqual([r.j.largura, r.j.altura], [1024, 900]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(v, 'imagens.json'))).itens[0], { cena: 'c1', arquivo: 'imagens/c1.jpg', prompt: 'Relógio antigo, fundo verde liso' });
  assert.equal((await rodar('imagem', id, 'c1', mp3)).cod, 1);
  const seq = JSON.parse(fs.readFileSync(path.join(v, 'status.json'))).seq; await rodar('status', id, '--etapa', 'imagens', '--rotulo', 'Imagem c1', '--feito', '1', '--total', '1'); (await rodar('status', id, '--etapa', 'imagens', '--rotulo', 'Pronto', '--estado', 'concluida'));
  const st = JSON.parse(fs.readFileSync(path.join(v, 'status.json'))); assert.equal(st.seq, seq + 2); assert.equal(st.estado, 'concluida');
  fs.writeFileSync(path.join(v, 'roteiro.json'), '{"versao":1}'); assert.equal((await rodar('conferir', id)).cod, 2);
  assert.equal((await rodar('montar', id)).cod, 1);
});
test('espera a decisão do roteiro e percebe quando a conversa fecha', async () => {
  const novo = async () => { const v = (await (await pedir('/api/videos', { method: 'POST', body: '{"tema":"Espera"}' })).json()).id; fs.writeFileSync(path.join(raiz, 'videos', v, 'roteiro.json'), JSON.stringify({ versao: 1, revisao: 1, titulo: 'Espera', cenas: [] })); return v; };
  const estado = async (v) => (await (await pedir(`/api/videos/${v}`)).json()).espera?.estado, ate = async (v, e) => { for (let i = 0; i < 60; i++) { if ((await estado(v)) === e) return; await new Promise((r) => setTimeout(r, 100)); } assert.equal(await estado(v), e); };
  const grava = (v, n, o) => pedir(`/api/videos/${v}/arquivo/${n}.json`, { method: 'PUT', body: JSON.stringify({ versaoRoteiro: 1, em: new Date().toISOString(), ...o }) });
  let v = await novo(), p = rodar('esperar', v); await ate(v, 'esperando'); await grava(v, 'aprovacao', { aprovado: true });
  let r = await p; assert.equal(r.cod, 0, r.err); assert.equal(r.j.decisao, 'aprovado'); assert.equal(await estado(v), 'entregue');
  v = await novo(); p = rodar('esperar', v); await ate(v, 'esperando'); await grava(v, 'mudancas', { texto: 'Encurtar a cena 2' }); r = await p; assert.equal(r.j.decisao, 'mudancas'); assert.match(r.j.pedido, /cena 2/);
  r = await rodar('esperar', v); assert.equal(r.j.decisao, 'mudancas'); // decisão tomada antes da espera vale na hora
  await new Promise((q) => setTimeout(q, 20)); await grava(v, 'aprovacao', { aprovado: true }); assert.equal((await rodar('esperar', v)).j.decisao, 'aprovado'); // vale a última
  v = await novo(); r = await rodar('esperar', v, '--minutos', '0.02'); assert.equal(r.j.decisao, null); assert.equal(await estado(v), 'venceu');
  v = await novo(); p = rodar('esperar', v); await ate(v, 'esperando'); const q = rodar('esperar', v); r = await p; assert.match(r.j.motivo, /Outra conversa/); assert.equal(await estado(v), 'esperando'); await grava(v, 'aprovacao', { aprovado: true }); assert.equal((await q).j.decisao, 'aprovado');
  v = await novo(); const c = new AbortController(); await pedir(`/api/videos/${v}/espera`, { signal: c.signal }); await ate(v, 'esperando'); c.abort(); await ate(v, 'caiu');
});
test('confere quais vozes a chave aceita', async () => { const r = await (await pedir('/api/voz/conferir', { method: 'POST', body: JSON.stringify({ vozes: ['vozboa', 'vozruim'] }) })).json(); if (r.erro) return assert.equal(r.codigo, 'sem_chave'); assert.deepEqual(r.aceitas, ['vozboa']); assert.equal(r.vozes.vozruim.aceita, false); });
