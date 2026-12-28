// Aprovação do vídeo pelo revisor. Vale para a versão exata do desenho: mudou cenas.js, video.json ou uma imagem, cai.
// Edição da pessoa em ajustes.json não derruba. Som, voz e título ficam fora da conta: o revisor julga o que se vê.
import { createHash } from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { gravarJson, lerJson, resolver } from './pasta.mjs';

/** Depois de tantas reprovações seguidas, o vídeo é mostrado com a lista do que falta, em vez de ficar preso. */
export const LIMITE_DE_RODADAS = 4;
const sha = (x) => createHash('sha256').update(x).digest('hex'), vistos = new Map();
async function shaDoArquivo(a) { const s = await fsp.stat(a), k = `${s.size}-${s.mtimeMs}`, v = vistos.get(a); if (v?.k === k) return v.h; const h = sha(await fsp.readFile(a)); vistos.set(a, { k, h }); return h; }

export async function impressao(raiz, id) {
  const base = path.dirname(await resolver(raiz, id, 'pedido.json')), imagens = {};
  for (const n of (await fsp.readdir(path.join(base, 'imagens')).catch(() => [])).sort()) if (/^[^.].*\.(png|jpe?g|webp)$/i.test(n)) imagens[n] = await shaDoArquivo(path.join(base, 'imagens', n));
  const codigo = await fsp.readFile(path.join(base, 'cenas.js'), 'utf8').catch(() => ''), v = (await lerJson(path.join(base, 'video.json')).catch(() => null)) ?? {}, { titulo, audio, cenas, ...resto } = v;
  const visto = { ...resto, cenas: (cenas ?? []).map(({ voz, sons, fala, nome, ...c }) => c) };
  return { total: sha(JSON.stringify([codigo.replace(/\r\n/g, '\n'), visto, imagens])), imagens };
}

const seguidas = (l) => { let n = 0; for (let i = l.length - 1; i >= 0 && !l[i].aprovado; i--) n++; return n; };
/** falta, mudou, reprovado, pendencias ou aprovado. Nulo quando o vídeo não passa pelo revisor. */
export async function entregaDe(raiz, v) {
  if (!v.pedido?.exigeRevisao || v.video?.motor !== 'cenas') return null;
  const l = v.laudo?.rodadas ?? [], u = l.at(-1), jaAprovado = l.some((r) => r.aprovado); if (!u) return { estado: 'falta', rodadas: 0, jaAprovado, defeitos: [] };
  const base = { rodadas: seguidas(l), jaAprovado, separado: u.separado, em: u.em, defeitos: u.defeitos ?? [] };
  if (v.laudo.impressao !== (await impressao(raiz, v.id)).total) return { ...base, estado: 'mudou' };
  return { ...base, estado: u.aprovado ? 'aprovado' : base.rodadas >= LIMITE_DE_RODADAS ? 'pendencias' : 'reprovado' };
}
export const liberado = (e) => !e || e.estado === 'aprovado' || e.estado === 'pendencias';
/** Cenas com defeito nas duas últimas rodadas: remendar de novo não resolve. */
export const cenasTeimosas = (l) => { const [a, b] = l.slice(-2); if (!b || a.aprovado || b.aprovado) return []; const c = (r) => new Set((r.defeitos ?? []).filter((d) => d.gravidade === 'reprova').map((d) => d.cena)); return [...c(b)].filter((q) => c(a).has(q)); };

export async function registrar(raiz, id, rodada, parecer, separado) {
  const a = await resolver(raiz, id, 'laudo.json'), l = (await lerJson(a).catch(() => null)) ?? { versao: 1, rodadas: [] }, d = parecer.defeitos;
  const r = { n: rodada.rodada, em: new Date().toISOString(), aprovado: !d.some((x) => x.gravidade === 'reprova'), separado, folhas: rodada.folhas.length, quadros: rodada.quadros, defeitos: d, itens: parecer.itens };
  l.impressao = rodada.impressao; l.imagens = rodada.imagens; l.rodadas = [...l.rodadas, r].slice(-30); await gravarJson(a, l); return { ...r, teimosas: cenasTeimosas(l.rodadas), seguidas: seguidas(l.rodadas) };
}
/** Troca de imagem feita pela pessoa no painel: a aprovação que valia continua valendo. */
export async function manter(raiz, id, fazer) {
  const a = await resolver(raiz, id, 'laudo.json'), l = await lerJson(a).catch(() => null), valia = l && l.impressao === (await impressao(raiz, id)).total, r = await fazer();
  if (valia) { const i = await impressao(raiz, id); await gravarJson(a, { ...l, impressao: i.total, imagens: i.imagens }); } return r;
}
