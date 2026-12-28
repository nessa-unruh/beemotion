import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yazl from 'yazl';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beemotion projetos ')), raiz = path.join(tmp, 'Estúdio'), app = path.join(tmp, 'app'), cli = path.resolve(import.meta.dirname, '../ferramentas/beemotion.mjs'); process.env.BEEMOTION_CONFIG = path.join(tmp, 'config'); fs.mkdirSync(path.join(app, 'painel'), { recursive: true });
const { iniciar } = await import('../servidor/servidor.mjs'), { comparar } = await import('../servidor/historico.mjs'), { gravarJson } = await import('../servidor/pasta.mjs'); let s, id, escolhida = null;
const pedir = (r, o = {}) => fetch(`http://127.0.0.1:${s.porta}/api/${r}`, { ...o, headers: { 'x-sessao': s.sessao, ...o.headers } }), j = async (r, o) => { const x = await pedir(r, o), c = await x.json(); if (!x.ok) throw Object.assign(Error(c.erro), { http: x.status, codigo: c.codigo }); return c; };
const env = (m, c) => ({ method: m, body: JSON.stringify(c) }), dormir = (ms) => new Promise((r) => setTimeout(r, ms)), V = (...p) => path.join(raiz, 'videos', id, ...p), ler = (...p) => JSON.parse(fs.readFileSync(V(...p))), grava = (n, d) => fs.writeFileSync(V(n), JSON.stringify(d));
const roteiro = { versao: 1, revisao: 1, titulo: 'Padaria', cenas: [{ id: 'c1', fala: 'Oi', quem: 'narrador', linha: 'A', destaque: 'B', imagem: null, movimento: 'm', duracaoPrevista: 2 }] };
before(async () => { s = await iniciar({ raiz, pastaApp: app, porta: 0, escolherPasta: async () => escolhida }); ({ id } = await j('videos', env('POST', { titulo: 'Padaria', tema: 'x' }))); grava('roteiro.json', roteiro); });
after(async () => { await s.fechar(); fs.rmSync(tmp, { recursive: true, force: true }); });
const zipDe = (arqs) => new Promise((ok) => { const z = new yazl.ZipFile(); for (const [n, c] of Object.entries(arqs)) z.addBuffer(Buffer.from(c), n); z.end(); const l = []; z.outputStream.on('data', (b) => l.push(b)).on('end', () => ok(Buffer.concat(l))); });

test('fontes, logo e trilha entram na pasta; outros nomes não', async () => {
  const por = (c) => pedir(`videos/${id}/arquivo/${c}`, { method: 'PUT', body: 'x' }).then((r) => r.status);
  for (const c of ['fontes/Minha-Fonte.woff2', 'fontes/b.ttf', 'marca/logo.png', 'marca/logo.svg', 'audio/trilha.mp3', 'audio/trilha.wav', 'musica/base.mp3']) assert.equal(await por(c), 200, c); for (const c of ['fontes/a.exe', 'marca/outro.png', 'roteiro.json', 'historico.json']) assert.equal(await por(c), 403, c);
  const v = await j('videos/' + id); assert.deepEqual([v.logo, v.trilha, v.fontes], ['marca/logo.svg', 'audio/trilha.wav', ['fontes/Minha-Fonte.woff2', 'fontes/b.ttf']]); assert.deepEqual(Object.keys(v.vozes), []);
  const r = await pedir(`videos/${id}/arquivo/fontes/Minha-Fonte.woff2`); assert.equal(r.headers.get('content-type'), 'font/woff2'); await r.text();
});
test('renomeia sem mudar a pasta, duplica, exclui e restaura', async () => {
  await j('videos/' + id, env('PATCH', { titulo: 'Pão às quatro' })); assert.equal(ler('roteiro.json').titulo, 'Pão às quatro'); fs.writeFileSync(V('saida/video.mp4'), 'x');
  const c = await j(`videos/${id}/duplicar`, env('POST', {})), v = await j('videos/' + c.id); assert.equal(v.roteiro.titulo, 'Pão às quatro (cópia)'); assert.equal(v.pedido.id, c.id); assert.equal(v.trilha, 'audio/trilha.wav'); assert.deepEqual(v.saidas, []);
  const l = await j('videos/' + c.id, { method: 'DELETE' }); assert.equal((await pedir('videos/' + c.id)).status, 404); assert.ok(fs.existsSync(path.join(raiz, 'lixeira/videos', l.item, 'roteiro.json'))); assert.equal((await j('lixeira'))[0].nome, 'Pão às quatro (cópia)');
  assert.equal((await j('lixeira/restaurar', env('POST', { item: l.item, colecao: 'videos' }))).id, c.id); assert.equal((await pedir('videos/' + c.id)).status, 200); await assert.rejects(j('lixeira/restaurar', env('POST', { item: '../x', colecao: 'videos' })), { http: 400 });
});
test('exporta em zip e importa como outro projeto', async () => {
  const r = await pedir(`videos/${id}/zip`), z = Buffer.from(await r.arrayBuffer()); assert.match(r.headers.get('content-disposition'), /\.zip"/); const n = await j('videos/zip', { method: 'POST', body: z }); assert.notEqual(n.id, id); const v = await j('videos/' + n.id); assert.equal(v.roteiro.cenas[0].fala, 'Oi'); assert.equal(v.pedido.id, n.id); assert.equal(v.logo, 'marca/logo.svg'); assert.deepEqual(v.saidas, []);
});
test('zip com caminho perigoso, tipo estranho ou sem projeto', async () => {
  const mau = await zipDe({ 'pedido.json': '{"titulo":"x"}', 'AAAAAAAAAA': 'x' }), troca = Buffer.from(mau.toString('latin1').replaceAll('AAAAAAAAAA', '../../fora'), 'latin1'); await assert.rejects(j('videos/zip', { method: 'POST', body: troca }), { http: 422 }); assert.ok(!fs.existsSync(path.join(raiz, 'fora')));
  await assert.rejects(j('videos/zip', { method: 'POST', body: await zipDe({ 'a.txt': 'x' }) }), { codigo: 'zip_sem_projeto' }); await assert.rejects(j('videos/zip', { method: 'POST', body: 'nada' }), { codigo: 'zip_invalido' });
  const m = await j('videos/zip', { method: 'POST', body: await zipDe({ 'p/pedido.json': '{"titulo":"Misto"}', 'p/virus.exe': 'x', 'p/imagens/c1.png': 'x' }) }); assert.deepEqual(m.ignorados, ['p/virus.exe']); assert.deepEqual((await j('videos/' + m.id)).imagens, ['imagens/c1.png']); assert.deepEqual(fs.readdirSync(path.join(raiz, '.beemotion')).filter((x) => x.startsWith('importar')), []);
});
test('escolher pasta', async () => { assert.deepEqual(await j('pasta', env('POST', {})), { cancelado: true }); escolhida = '/x'; assert.deepEqual(await j('pasta', env('POST', {})), { pasta: '/x' }); });
test('histórico guarda o que mudou, com alvo', async () => {
  await dormir(300); const r = structuredClone({ ...roteiro, titulo: 'Pão às quatro' }); r.revisao = 2; r.cenas[0].linha = 'Nova'; r.cenas.push({ ...r.cenas[0], id: 'c2' }); await gravarJson(V('roteiro.json'), r); await dormir(500);
  const h = ler('historico.json').itens; const l = h.find((i) => i.alvo === 'c1.linha'); assert.deepEqual(l.campos.linha, ['A', 'Nova']); assert.ok(h.some((i) => i.alvo === 'c2' && i.acao === 'criou')); assert.deepEqual(h.map((i) => i.n), h.map((_, i) => i + 1));
  const c = spawnSync(process.execPath, [cli, 'ajuda']); assert.equal(c.status, 0);
  await Promise.all([1, 2, 3, 4].map((n) => j(`videos/${id}/status`, env('POST', { etapa: 'montagem', rotulo: 'r' + n, alvo: 'c1.linha' })))); assert.equal(ler('status.json').seq, 4); assert.equal(ler('historico.json').itens.filter((i) => i.tipo === 'etapa').length, 4);
});
test('comparação: item livre, ordem e remoção', () => {
  const a = { cenas: [{ id: 'c1', itens: [{ id: 'i1', x: 1 }], texto: { linha: 'a' } }, { id: 'c2' }, { id: 'c3' }] }, b = { cenas: [{ id: 'c2' }, { id: 'c1', itens: [{ id: 'i1', x: 2 }, { id: 'i2' }], texto: { linha: 'b' } }] };
  assert.deepEqual(comparar('video.json', a, b).map((i) => `${i.alvo} ${i.acao}`).sort(), ['c1.i1 mudou', 'c1.i2 criou', 'c1.linha mudou', 'c3 removeu', 'video.ordem mudou']);
});
test('referências: enviar, medir, ficha, renomear e excluir', async () => {
  const { id: r } = await j('referencias?nome=' + encodeURIComponent('Reels da Ação (1).mp4'), { method: 'POST', body: 'vídeo' }); assert.equal(r, 'reels-da-acao-1'); let l = (await j('referencias'))[0]; assert.deepEqual([l.nome, l.tipo, l.situacao, l.ficha, l.arquivo], ['Reels da Ação (1)', 'video', 'medindo', null, 'original.mp4']);
  assert.equal(await (await pedir(`referencias/${r}/arquivo/original.mp4`)).text(), 'vídeo'); const por = (c, b) => pedir(`referencias/${r}/arquivo/${c}`, { method: 'PUT', body: b }).then((x) => x.status); assert.equal(await por('ficha.json', '{}'), 403); assert.equal(await por('medidas.json', JSON.stringify({ cortes: [1, 2], duracaoMedia: 1.5, bpm: 120, paleta: ['#FFFFFF', '#101010', '#E04020'], quadros: [] })), 200);
  const { gravarFicha } = await import('../servidor/referencias.mjs'), f = await gravarFicha(raiz, r, { descricao: 'Corte rápido', estilo: 'colagem-grafica', regras: ['a'] }); assert.deepEqual([f.cortes, f.bpm, f.paleta], [2, 120, { papel: '#FFFFFF', tinta: '#101010', destaque: '#E04020' }]);
  await j('referencias/' + r, env('PATCH', { nome: 'Novo' })); l = (await j('referencias'))[0]; assert.deepEqual([l.nome, l.ficha.nome, l.situacao], ['Novo', 'Novo', 'pronta']); await j('referencias/' + r, { method: 'DELETE' }); assert.deepEqual(await j('referencias'), []); await assert.rejects(j('referencias?nome=x.exe', { method: 'POST', body: 'x' }), { http: 400 });
});
