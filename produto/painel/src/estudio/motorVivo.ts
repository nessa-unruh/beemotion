// O motor da prévia, fora do React. Mudança de estado vira, no máximo, um desenho por quadro da tela.
import { arquivosDaReceita, carregarFontes, carregarRecursos, Motor, Tocador, type Receita, type Recursos } from '../motor';
import { api } from '../api';
import { falhou } from '../comum/pecas';
import { gravarImagem } from '../comum/midia';
import { marcarVersao, useVideo } from '../video';
import { useEstudio, itemEm, itemDe } from './estado';

export const vivo: { motor: Motor | null; tocador: Tocador | null; rec: Recursos | null } = { motor: null, tocador: null, rec: null };
const g = useEstudio.getState, s = useEstudio.setState;
const url = (c: string) => api.url(g().id, c, useVideo.getState().versao(c));
const ouvintes = new Set<() => void>(); // quem precisa saber que o quadro ou os recursos mudaram
export const aoDesenhar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
const trocas = new Set<() => void>(); export const aoTrocarRecurso = (f: () => void) => { trocas.add(f); return () => { trocas.delete(f); }; };
const sons = new Set<() => void>(); export const aoSomPronto = (f: () => void) => { sons.add(f); return () => { sons.delete(f); }; };
const refazerSom = () => { vivo.tocador?.atualizar().catch(falhou('O som não foi preparado')); };
const contar = () => ouvintes.forEach((f) => f());

let q = 0, somEspera = 0, trecho: { volta: number } | null = null;
function pedirQuadro() { if (!q) q = requestAnimationFrame(() => { q = 0; const m = vivo.motor; if (m && !g().tocando) { m.desenhar(g().t); contar(); } }); }

export async function ligarMotor(canvas: HTMLCanvasElement) {
  await carregarFontes(); const rec = await carregarRecursos(g().receita, url), motor = await Motor.criar(canvas, 0.5, rec);
  motor.definirReceita(g().receita); vivo.rec = rec; vivo.motor = motor;
  vivo.tocador = new Tocador(motor, {
    aoQuadro: (t) => { if (!g().tocando) return; const i = itemEm(t); s({ t, ...(i.cena.id !== g().cena && !trecho ? { cena: i.cena.id, alvo: null, alvos: [] } : {}) }); contar(); },
    aoParar: (t) => { const v = trecho; trecho = null; if (g().tocando) s({ tocando: false, t: v ? v.volta : t }); pedirQuadro(); },
    aoSom: () => sons.forEach((f) => f()),
  });
  motor.desenhar(g().t); contar(); refazerSom();
  const fim = useEstudio.subscribe((n, a) => {
    if (n.receita !== a.receita) { motor.definirReceita(n.receita); clearTimeout(somEspera); somEspera = window.setTimeout(() => { refazerSom(); }, n.tocando ? 0 : 200); if (arquivosDe(n.receita) !== arquivosDe(a.receita)) recarregarRecursos(); }
    if (a.tocando && !n.tocando) vivo.tocador?.parar(); // vale também para o som que ainda está sendo preparado
    if (n.receita !== a.receita || (n.t !== a.t && !n.tocando) || (a.tocando && !n.tocando)) pedirQuadro();
  });
  return () => { fim(); clearTimeout(somEspera); cancelAnimationFrame(q); q = 0; vivo.tocador?.destruir(); motor.destruir(); vivo.motor = vivo.tocador = vivo.rec = null; };
}
/** Tudo que a receita lê da pasta. Mudou a lista, os recursos são carregados de novo. */
const arquivosDe = (r: Receita) => [r.audio.arquivo, r.fontesProprias?.titulo, r.fontesProprias?.texto, arquivosDaReceita(r), ...r.cenas.flatMap((c) => [c.voz?.arquivo, c.texto.fonte, ...c.itens.map((i) => i.fonte)])].filter(Boolean).join('|');
let carga = 0;
export async function recarregarRecursos(caminhos: string[] = []) {
  if (!vivo.motor || !vivo.rec) return; const n = ++carga;
  for (const c of caminhos) { delete vivo.rec.imagens[c]; delete vivo.rec.vozes[c]; }
  const rec = await carregarRecursos(g().receita, url, { ...vivo.rec, ausentes: [] }); if (n !== carga || !vivo.motor) return;
  vivo.rec = rec; vivo.motor.definirRecursos(rec); refazerSom(); pedirQuadro(); contar(); trocas.forEach((f) => f());
}
export function tocarOuParar() { if (g().tocando) return s({ tocando: false }); trecho = null; const total = vivo.motor?.tl.total ?? 0; comecar(g().t >= total - 0.06 ? 0 : g().t); }
function comecar(de: number, ate?: number) { if (!vivo.tocador) return; s({ tocando: true, editando: null }); vivo.tocador.tocar(de, ate).catch((e) => { trecho = null; s({ tocando: false }); falhou('O som não foi preparado')(e); }); }
let esperaRever = 0;
/** Mostra o efeito de uma mudança de movimento e volta ao ponto em que a pessoa estava. */
export function rever(tipo: 'entrada' | 'cena') {
  clearTimeout(esperaRever); esperaRever = window.setTimeout(() => { if (!vivo.motor) return; const i = itemDe(g().cena), volta = trecho?.volta ?? g().t; if (g().tocando) { trecho = null; s({ tocando: false }); }
    trecho = { volta }; comecar(Math.max(0, i.inicio - (i.i ? 0.15 : 0)), Math.min(i.fim - 0.04, tipo === 'cena' ? Infinity : i.inicio + 1.6)); }, 260);
}
/** Troca ou adiciona a imagem da cena em um arquivo novo: a imagem do Claude continua na pasta e o desfazer funciona. */
export async function arquivoNovo(cena: string, f: File) { const c = `imagens/${cena}-${Date.now().toString(36)}.png`; await gravarImagem(g().id, c, f); marcarVersao(c); return c; }
