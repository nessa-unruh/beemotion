// Tudo aqui é função pura do tempo. Som e imagem leem a MESMA agenda, e por isso ficam alinhados.
import type { Cena, Item, Receita } from './receita';

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const CURVAS: Record<string, (p: number) => number> = {
  'linear': (p) => p,
  'cubic.out': (p) => 1 - (1 - p) ** 3,
  'expo.out': (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  'back.out': (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  'elastica': (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 2 ** (-9 * p) * Math.sin((p * 8 - 0.75) * 2.0944) + 1),
};
/** Curva pelo nome, ou a curva livre: bezier de x1, y1, x2, y2, como no CSS. */
export function curvaDe(m: { curva: string; bezier: readonly number[] }): (p: number) => number {
  if (m.curva !== 'livre') return CURVAS[m.curva]; const [x1, y1, x2, y2] = m.bezier, b = (a: number, c: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * c * u * u * (1 - u) + u ** 3;
  return (p) => { if (p <= 0) return 0; if (p >= 1) return 1; let a = 0, z = 1; for (let i = 0; i < 22; i++) { const u = (a + z) / 2; if (b(x1, x2, u) < p) a = u; else z = u; } return b(y1, y2, (a + z) / 2); };
}
export const suave = (p: number) => { p = limitar(p); return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; };

export function sorteio(semente: number) { // mulberry32: mesma semente, mesma sequência
  let a = semente >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function linhaDoTempo(r: Receita) {
  let t = 0;
  const itens = r.cenas.map((cena, i) => { const inicio = t; t += cena.duracao; return { cena, i, inicio, fim: t }; });
  return { itens, total: t, quadros: Math.round(t * r.formato.fps) };
}

const limpar = (s: string) => s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[^a-z0-9]/g, '');
const palavrasDe = (s: string) => (s.trim() ? s.trim().split(/\s+/) : []);

/** Tempo de cada palavra da tela a partir da fala. Nulo quando menos da metade tem par. */
function pelaFala(c: Cena, tela: string[], t: number[], inicio: number, atraso: number): number[] | null {
  if (!c.voz?.palavras.length || !tela.length) return null;
  const fala = c.voz.palavras.map((p) => limpar(p.texto)), achado: (number | null)[] = []; let k = 0; t = [...t];
  for (const w of tela.map(limpar)) { const j = w ? fala.indexOf(w, k) : -1; if (j < 0) achado.push(null); else { achado.push(c.voz.inicio + c.voz.palavras[j].de - 0.05); k = j + 1; } }
  if (achado.filter((x) => x !== null).length < Math.ceil(tela.length / 2)) return null;
  for (let i = 0; i < tela.length; i++) { // palavra sem par na fala fica entre as vizinhas
    let x = achado[i]; if (x === null) { const antes = i ? t[i - 1] : inicio - atraso, prox = achado.slice(i).find((y) => y !== null); x = prox != null ? Math.min(antes + atraso, prox) : antes + atraso; }
    t[i] = Math.min(Math.max(x, inicio, i ? t[i - 1] : 0), Math.max(inicio, c.duracao - 0.5));
  }
  return t;
}
export type Grupo = { palavras: { texto: string; t: number }[]; de: number; ate: number };
/** Legenda: grupos curtos no tempo da fala. Sem texto próprio, usa a fala da cena. */
export function legenda(c: Cena, texto: string, t0: number, fim: number): Grupo[] {
  let ps: { texto: string; t: number }[]; const proprio = palavrasDe(texto);
  if (!proprio.length && c.voz?.palavras.length) ps = c.voz.palavras.flatMap((p) => palavrasDe(p.texto).map((w, i) => ({ texto: w, t: c.voz!.inicio + p.de + i * 0.05 })));
  else { const ws = proprio.length ? proprio : palavrasDe(c.fala), soma = ws.reduce((a, w) => a + w.length + 1, 0), vai = Math.max(0.3, (c.voz ? c.voz.inicio + c.voz.duracao : fim - 0.3) - t0); let n = 0; const t = ws.map((w) => { const x = t0 + (n / soma) * vai; n += w.length + 1; return x; }), f = pelaFala(c, ws, t, t0, 0.15) ?? t; ps = ws.map((w, i) => ({ texto: w, t: f[i] })); }
  const g: Grupo[] = []; let a: Grupo['palavras'] = []; const fechar = () => { if (a.length) g.push({ palavras: a, de: a[0].t, ate: fim }); a = []; };
  for (const p of ps) { if (a.length >= 4 || a.reduce((n, x) => n + x.texto.length + 1, p.texto.length) > 22) fechar(); a.push(p); if (/[.!?;:]$/.test(p.texto)) fechar(); } fechar();
  g.forEach((x, i) => { if (g[i + 1]) x.ate = g[i + 1].de; }); return g;
}
export type AgendaItem = { t0: number; fim: number; palavras: string[]; t: number[]; passoLetra: number; grupos: Grupo[] };
/** Momentos de um item livre. */
export function agendaItem(c: Cena, i: Item): AgendaItem {
  const k = c.itens.filter((x) => x.inicio === null).indexOf(i), t0 = i.inicio ?? (c.transicao.tipo === 'corte' ? 0.04 : c.transicao.duracao * 0.45) + Math.max(0, k) * 0.12, fim = Math.max(t0, i.fim ?? c.duracao), a = i.atraso / 1000, passo = i.modo === 'letra' || i.modo === 'gigante' ? a * 0.32 : 0;
  const palavras = i.tipo === 'texto' ? palavrasDe(i.texto) : []; let u = t0; let t = palavras.map((w) => { const x = u; if (i.modo !== 'bloco') u += passo ? Math.max(a, w.length * passo) : a; return x; });
  if (i.inicio === null && i.modo !== 'bloco') t = pelaFala(c, palavras, t, t0, a) ?? t;
  return { t0, fim, palavras, t, passoLetra: passo, grupos: i.tipo === 'texto' && i.modo === 'legenda' ? legenda(c, i.texto, t0, fim) : [] };
}
/** Momentos de cada elemento, relativos ao início da cena. Com narração, a palavra na tela entra no tempo da fala. */
export function agenda(c: Cena) {
  const v = c.movimento.velocidade, atraso = c.movimento.atraso / 1000, corte = c.transicao.tipo === 'corte', P = c.partes, modo = c.texto.modo;
  const entrada = 0.5 / v, palavras = modo === 'legenda' ? [] : palavrasDe(c.texto.linha), destaques = modo === 'legenda' ? [] : palavrasDe(c.texto.destaque);
  const auto = corte ? 0.04 : c.transicao.duracao * 0.45, inicioTexto = P.texto.inicio ?? auto, porLetra = modo === 'letra' || modo === 'maquina', total = palavras.join(' ').length + destaques.join(' ').length, passoLetra = modo === 'palavra' || modo === 'bloco' ? 0 : modo === 'maquina' ? Math.min(Math.max(0.02, atraso * 0.55), (c.duracao * 0.55) / Math.max(1, total)) : modo === 'letra' ? Math.min(atraso * 0.42, (c.duracao * 0.5) / Math.max(1, total)) : atraso * 0.32;
  let u = inicioTexto; let t = palavras.map((w, i) => { if (!porLetra) return inicioTexto + i * atraso; const x = u; u += (w.length + 1) * passoLetra; return x; }); if (!porLetra) u = inicioTexto + palavras.length * atraso + (palavras.length ? 0.06 : 0);
  for (const d of destaques) { t.push(u); u += porLetra ? (d.length + 1) * passoLetra : Math.max(atraso, d.length * passoLetra); }
  if (modo === 'bloco') t = t.map(() => inicioTexto); else t = pelaFala(c, [...palavras, ...destaques], t, inicioTexto, atraso) ?? t;
  const tPalavras = t.slice(0, palavras.length), tDestaques = t.slice(palavras.length), fimDe = (k: keyof typeof P) => P[k].fim ?? c.duracao;
  // no corte seco a imagem já vem chegando, para o primeiro quadro não ficar vazio
  return { entrada, tForma: P.forma.inicio ?? (corte ? -0.16 : auto * 0.4), tImagem: P.imagem.inicio ?? (corte ? -0.1 : auto * 0.6 + 0.02), tEtiqueta: P.etiqueta.inicio ?? (corte ? -0.16 : auto * 0.4), palavras, destaques, tPalavras, tDestaques, passoLetra,
    fim: { forma: fimDe('forma'), imagem: fimDe('imagem'), texto: fimDe('texto'), etiqueta: fimDe('etiqueta') }, grupos: modo === 'legenda' ? legenda(c, '', inicioTexto, fimDe('texto')) : [] };
}

export type Evento = { t: number; tipo: Receita['cenas'][number]['sons'][number]['tipo']; forca: number; dur?: number };
export function eventos(r: Receita): Evento[] {
  const ev: Evento[] = [];
  for (const { cena: c, i, inicio } of linhaDoTempo(r).itens) {
    for (const x of c.sons) if (x.t < c.duracao) ev.push({ t: inicio + x.t, tipo: x.tipo, forca: x.volume, dur: 0.5 });
    for (const x of c.itens) { if (x.oculto || x.som === 'nenhum') continue; const g = agendaItem(c, x), tipo = x.som === 'auto' ? (!c.sonsAuto || x.tipo === 'forma' || g.grupos.length ? null : x.tipo === 'imagem' ? 'impacto' : 'toque') : x.som; if (tipo && g.t0 < c.duracao) ev.push({ t: inicio + g.t0 + (tipo === 'impacto' ? 0.1 : 0), tipo, forca: x.som === 'auto' ? 0.55 : 0.9, dur: 0.5 }); }
    if (c.efeito === 'sino') ev.push({ t: inicio + (agenda(c).tDestaques[0] ?? 0.2), tipo: 'sino', forca: 1 });
    if (!c.sonsAuto) continue; const a = agenda(c);
    if (c.transicao.tipo === 'corte' || c.transicao.tipo === 'piscada' || i === 0) ev.push({ t: inicio, tipo: 'corte', forca: 0.8 });
    else ev.push({ t: inicio, tipo: 'vento', forca: 0.8, dur: c.transicao.duracao });
    if (c.imagem && !c.partes.imagem.oculto) ev.push({ t: inicio + Math.max(0, a.tImagem + 0.1 / c.movimento.velocidade), // nunca antes do corte
      tipo: 'impacto', forca: 0.55 + 0.25 * c.movimento.intensidade });
    if (!c.partes.texto.oculto && c.texto.modo === 'bloco') ev.push({ t: inicio + (a.tDestaques[0] ?? a.tPalavras[0] ?? 0), tipo: 'toque', forca: 1 }); else if (!c.partes.texto.oculto) {
    a.tPalavras.forEach((t) => ev.push({ t: inicio + t, tipo: 'toque', forca: 0.4 }));
    a.tDestaques.forEach((t, k) => ev.push({ t: inicio + t, tipo: 'toque', forca: k ? 0.6 : 1 })); }
  }
  return ev.sort((x, y) => x.t - y.t);
}
