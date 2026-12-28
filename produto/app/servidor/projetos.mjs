// Projetos: renomear, duplicar, lixeira, exportar e importar em zip.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import yazl from 'yazl';
import yauzl from 'yauzl';
import { Erro, JSONS, colecao, conferirCaminho, criarVideo, gravar, gravarJson, lerJson, limiteDoPainel, pastaDe, renomear, resolver } from './pasta.mjs';

const existe = (p) => fsp.access(p).then(() => true, () => false);
const exigir = async (raiz, id, col = 'videos') => { const p = pastaDe(raiz, id, col); if (!(await existe(p))) throw new Erro(404, 'nao_encontrado', `${id} não existe.`); return p; };

/** Muda o título em todos os arquivos que o mostram. A pasta e o id continuam. */
export async function renomearVideo(raiz, id, titulo) {
  titulo = String(titulo ?? '').trim().slice(0, 120); if (!titulo) throw new Erro(400, 'sem_titulo', 'Informe o título.');
  const base = await exigir(raiz, id);
  for (const n of ['pedido', 'roteiro', 'video']) { const a = path.join(base, n + '.json'), j = await lerJson(a); if (j && j.titulo !== titulo) await gravarJson(a, { ...j, titulo }); }
  return { id, titulo };
}

/** Copia tudo menos o que pertence à execução anterior: vídeos exportados, revisão, andamento e histórico. */
export async function duplicarVideo(raiz, id) {
  const base = await exigir(raiz, id), pedido = (await lerJson(path.join(base, 'pedido.json'))) ?? {}, atual = (await lerJson(path.join(base, 'roteiro.json')))?.titulo || pedido.titulo || id;
  const titulo = `${atual.replace(/ \(cópia( \d+)?\)$/, '').slice(0, 110)} (cópia)`, novo = await criarVideo(raiz, { ...pedido, titulo }), destino = pastaDe(raiz, novo.id);
  try {
    await fsp.cp(base, destino, { recursive: true, filter: (o) => { const r = path.relative(base, o); return !/^(saida|revisao)([\\/]|$)/.test(r) && !['pedido.json', 'revisao.json', 'status.json', 'historico.json'].includes(r) && !path.basename(o).startsWith('.~'); } });
    await renomearVideo(raiz, novo.id, titulo);
  } catch (e) { await fsp.rm(destino, { recursive: true, force: true }); throw e; }
  return novo;
}

// ---------- lixeira ----------
/** Move para lixeira/<coleção>/<id>. Nada é apagado de vez. */
export async function paraLixeira(raiz, id, col = 'videos') {
  const base = await exigir(raiz, id, col), dir = path.join(raiz, 'lixeira', col); await fsp.mkdir(dir, { recursive: true });
  let item = id; for (let n = 2; await existe(path.join(dir, item)); n++) item = `${id.slice(0, 84)}-${n}`;
  await renomear(base, path.join(dir, item)); return { item, colecao: col };
}
export async function listarLixeira(raiz) {
  const l = [];
  for (const col of ['videos', 'referencias']) for (const d of await fsp.readdir(path.join(raiz, 'lixeira', col), { withFileTypes: true }).catch(() => [])) {
    if (!d.isDirectory()) continue; const b = path.join(raiz, 'lixeira', col, d.name), j = await lerJson(path.join(b, col === 'videos' ? 'pedido.json' : 'dados.json')).catch(() => null), s = await fsp.stat(b);
    l.push({ item: d.name, colecao: col, nome: j?.titulo || j?.nome || d.name, em: s.ctime.toISOString() });
  }
  return l.sort((a, b) => b.em.localeCompare(a.em));
}
export async function restaurar(raiz, item, col = 'videos') {
  const de = path.join(raiz, 'lixeira', colecao(col), path.basename(pastaDe(raiz, String(item), col))); if (!(await existe(de))) throw new Erro(404, 'nao_encontrado', 'Este item não está na lixeira.');
  let id = item; for (let n = 2; await existe(pastaDe(raiz, id, col)); n++) id = `${item.slice(0, 84)}-${n}`;
  await fsp.mkdir(path.join(raiz, col), { recursive: true }); await renomear(de, pastaDe(raiz, id, col));
  const a = path.join(pastaDe(raiz, id, col), col === 'videos' ? 'pedido.json' : 'dados.json'), j = await lerJson(a).catch(() => null); if (j && j.id !== id) await gravarJson(a, { ...j, id });
  return { id };
}

// ---------- zip ----------
const FORA = /^(saida|revisao)\//;
async function arquivosDe(base, rel = '') {
  const l = []; for (const d of await fsp.readdir(path.join(base, rel), { withFileTypes: true })) { if (d.name.startsWith('.')) continue; const r = rel ? `${rel}/${d.name}` : d.name; if (d.isDirectory()) l.push(...(await arquivosDe(base, r))); else if (d.isFile() && !FORA.test(r) && r !== 'status.json') l.push(r); }
  return l;
}
/** Fluxo do zip do projeto. Os vídeos exportados ficam de fora. */
export async function zipDoVideo(raiz, id) {
  const base = await exigir(raiz, id), z = new yazl.ZipFile();
  for (const r of await arquivosDe(base)) z.addFile(path.join(base, ...r.split('/')), `${id}/${r}`, { compress: /\.(json|svg|wav|ttf|otf)$/i.test(r) });
  z.end(); return z.outputStream;
}

const aceito = (r) => { if (FORA.test(r)) return 0; const m = /^(\w+)\.json$/.exec(r); if (m) return JSONS.includes(m[1]) && m[1] !== 'status' ? 20e6 : 0; try { return limiteDoPainel(r); } catch { return 0; } };
const MAX_ZIP = 2e9, MAX_ABERTO = 4e9, MAX_ITENS = 5000;
export async function importarZip(raiz, fluxo) {
  const tmp = path.join(raiz, '.beemotion', `importar-${randomBytes(4).toString('hex')}`), arq = path.join(tmp, 'projeto.zip'); let z;
  try {
    await gravar(arq, fluxo, MAX_ZIP);
    z = await new Promise((ok, ruim) => yauzl.open(arq, { lazyEntries: true, autoClose: false }, (e, x) => (e ? ruim(new Erro(422, 'zip_invalido', 'Este arquivo não é um zip válido.')) : ok(x))));
    if (z.entryCount > MAX_ITENS) throw new Erro(422, 'zip_invalido', 'O zip tem arquivos demais.');
    const itens = await new Promise((ok, ruim) => { const l = []; z.on('entry', (e) => { if (!e.fileName.endsWith('/')) l.push(e); z.readEntry(); }); z.on('end', () => ok(l)); z.on('error', () => ruim(new Erro(422, 'zip_invalido', 'O zip está danificado ou tem caminhos não permitidos.'))); z.readEntry(); });
    const raizZip = itens.map((e) => e.fileName).filter((n) => /(^|\/)pedido\.json$/.test(n)).sort((a, b) => a.length - b.length)[0]; if (raizZip === undefined) throw new Erro(422, 'zip_sem_projeto', 'Este zip não é um projeto do Beemotion: falta pedido.json.');
    const prefixo = raizZip.slice(0, -'pedido.json'.length), pasta = path.join(tmp, 'projeto'), ignorados = []; let total = 0;
    for (const e of itens) {
      const r = e.fileName.startsWith(prefixo) ? e.fileName.slice(prefixo.length) : '', max = r && aceito(r); if (!max) { ignorados.push(e.fileName); continue; }
      const partes = conferirCaminho(r); if ((total += e.uncompressedSize) > MAX_ABERTO) throw new Erro(413, 'arquivo_grande', 'O projeto passa do tamanho permitido.');
      const s = await new Promise((ok, ruim) => z.openReadStream(e, (x, f) => (x ? ruim(new Erro(422, 'zip_invalido', `Não consegui ler ${r}.`)) : ok(f)))); await gravar(path.join(pasta, ...partes), s, max);
      if (r.endsWith('.json')) await lerJson(path.join(pasta, ...partes));
    }
    const pedido = await lerJson(path.join(pasta, 'pedido.json')); if (!pedido || typeof pedido !== 'object' || Array.isArray(pedido)) throw new Erro(422, 'zip_sem_projeto', 'O pedido.json deste projeto não é válido.');
    const { id } = await criarVideo(raiz, { ...pedido, titulo: String(pedido.titulo || pedido.tema || 'Projeto importado') }); await fsp.rm(path.join(pasta, 'pedido.json'));
    await fsp.cp(pasta, pastaDe(raiz, id), { recursive: true }); return { id, ignorados };
  } finally { z?.close(); await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {}); }
}
