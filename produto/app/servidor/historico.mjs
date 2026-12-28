// Andamento e histórico do vídeo. As mudanças saem da comparação entre a versão anterior e a nova de cada arquivo,
// então os cursores e o replay mostram o que de fato mudou, sem gastar o plano do Claude com avisos.
import fsp from 'node:fs/promises';
import path from 'node:path';
import { gravarJson, lerJson, resolver } from './pasta.mjs';

const MAX = 3000, POR_VEZ = 80, OBSERVADOS = /^(roteiro|video|imagens)\.json$/;
const GRUPO = { 'texto.linha': 'linha', 'texto.destaque': 'destaque', fala: 'voz', quem: 'voz', duracao: 'cena', duracaoPrevista: 'cena', fundo: 'cena' };
const grupo = (cam, k) => GRUPO[cam] ?? (k === 'partes' ? cam.split('.')[1] ?? k : k === 'sonsAuto' ? 'sons' : k);
const simples = (x) => (typeof x === 'string' ? x.slice(0, 200) : x === null || typeof x !== 'object' ? x : undefined);
const comId = (x) => Array.isArray(x) && x.length > 0 && x.every((i) => i && typeof i === 'object' && typeof i.id === 'string');
const objeto = (x) => x && typeof x === 'object' && !Array.isArray(x);

function folhas(a, b, cam, ver) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (objeto(a) && objeto(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) folhas(a[k], b[k], cam ? `${cam}.${k}` : k, ver); return; }
  ver(cam, a, b);
}
/** Compara duas versões e devolve [{ alvo, acao, campos: { caminho: [de, para] } }]. */
export function comparar(arquivo, antes, depois) {
  const itens = new Map(), por = (alvo, acao, campo, de, para) => { const i = itens.get(alvo) ?? { alvo, acao }; if (campo) (i.campos ??= {})[campo] = [simples(de) ?? null, simples(para) ?? null]; itens.set(alvo, i); };
  if (!depois) return [];
  if (arquivo === 'imagens.json') { const v = new Map((antes?.itens ?? []).map((i) => [i.cena, i])); for (const i of depois.itens ?? []) folhas(v.get(i.cena) ?? {}, i, '', (c, a, b) => por(`${i.cena}.imagem`, v.has(i.cena) ? 'mudou' : 'criou', c, a, b)); return [...itens.values()]; }
  const { cenas: ca = [], ...va } = antes ?? {}, { cenas: cd = [], ...vd } = depois, velhas = new Map(ca.map((c) => [c.id, c]));
  if (antes) for (const k of new Set([...Object.keys(va), ...Object.keys(vd)])) if (!['revisao', 'versao', 'semente'].includes(k)) folhas(va[k], vd[k], k, (c, a, b) => por('video.' + k, 'mudou', c, a, b));
  for (const c of cd) {
    const v = velhas.get(c.id); velhas.delete(c.id); if (!v) { por(c.id, 'criou'); continue; }
    for (const k of new Set([...Object.keys(v), ...Object.keys(c)])) {
      if (k !== 'sons' && (comId(v[k]) || comId(c[k]))) { // itens livres: cada um é um alvo próprio
        const w = new Map((v[k] ?? []).map((i) => [i.id, i])); for (const i of c[k] ?? []) { const x = w.get(i.id); w.delete(i.id); if (!x) por(`${c.id}.${i.id}`, 'criou'); else folhas(x, i, '', (cam, a, b) => por(`${c.id}.${i.id}`, 'mudou', cam, a, b)); } for (const i of w.keys()) por(`${c.id}.${i}`, 'removeu');
      } else folhas(v[k], c[k], k, (cam, a, b) => por(`${c.id}.${grupo(cam, k)}`, 'mudou', cam, a, b));
    }
  }
  for (const id of velhas.keys()) por(id, 'removeu');
  if (antes && cd.map((c) => c.id).filter((i) => ca.some((c) => c.id === i)).join() !== ca.map((c) => c.id).filter((i) => cd.some((c) => c.id === i)).join()) por('video.ordem', 'mudou');
  return [...itens.values()];
}

export async function anotar(raiz, id, novos) {
  if (!novos.length) return; const a = await resolver(raiz, id, 'historico.json'), h = (await lerJson(a).catch(() => null)) ?? { versao: 1, itens: [] }, em = new Date().toISOString(); let n = h.itens.at(-1)?.n ?? 0;
  h.itens.push(...novos.slice(0, POR_VEZ).map((i) => ({ n: ++n, em, ...i }))); if (h.itens.length > MAX) h.itens = h.itens.slice(-MAX); await gravarJson(a, h);
}
export async function gravarStatus(raiz, id, d) {
  const a = await resolver(raiz, id, 'status.json'), antes = await lerJson(a).catch(() => null), s = { seq: (antes?.seq ?? 0) + 1, estado: 'em_andamento', ...d, em: new Date().toISOString() };
  await gravarJson(a, s); await anotar(raiz, id, [{ quem: 'claude', tipo: 'etapa', etapa: s.etapa, rotulo: s.rotulo, estado: s.estado, ...(s.alvo && { alvo: s.alvo }) }]); return s;
}

/** Fica dentro do servidor: guarda a última versão de cada arquivo e grava as diferenças, um vídeo por vez. */
export function criarHistorico(raiz, aviso = () => {}) {
  const ultimas = new Map(), filas = new Map(), doPainel = new Map();
  const fila = (id, f) => { const p = (filas.get(id) ?? Promise.resolve()).then(f); const q = p.catch((e) => aviso('Histórico: ' + e.message)); filas.set(id, q); q.then(() => filas.get(id) === q && filas.delete(id)); return p; };
  const ler = async (id, c) => lerJson(await resolver(raiz, id, c)).catch(() => null);
  return {
    async iniciar() { for (const d of await fsp.readdir(path.join(raiz, 'videos'), { withFileTypes: true }).catch(() => [])) if (d.isDirectory()) for (const n of ['roteiro.json', 'video.json', 'imagens.json']) { const j = await ler(d.name, n); if (j) ultimas.set(`${d.name}/${n}`, j); } },
    painelGravou(id, c) { doPainel.set(`${id}/${c}`, Date.now()); },
    viu(id, c, rev) {
      const k = `${id}/${c}`;
      if (OBSERVADOS.test(c)) fila(id, async () => { const novo = await ler(id, c); if (!novo) return; const antes = ultimas.get(k); ultimas.set(k, novo); await anotar(raiz, id, comparar(c, antes, novo).map((i) => ({ quem: 'claude', tipo: 'mudanca', arquivo: c, ...i }))); }).catch(() => {});
      const m = /^imagens\/([a-z][a-z0-9-]{0,60})\.(png|jpe?g|webp)$/i.exec(c); if (m && rev) { const pessoa = Date.now() - (doPainel.get(k) ?? 0) < 3000; fila(id, () => anotar(raiz, id, [{ quem: pessoa ? 'pessoa' : 'claude', tipo: 'mudanca', arquivo: c, alvo: `${m[1]}.imagem`, acao: 'criou' }])).catch(() => {}); }
    },
    status: (id, d) => fila(id, () => gravarStatus(raiz, id, d)),
  };
}
