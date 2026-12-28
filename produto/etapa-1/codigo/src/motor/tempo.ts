// Tudo aqui é função pura do tempo. Som e imagem leem a MESMA agenda, e por isso ficam alinhados.
import type { Cena, Receita } from './receita';

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const CURVAS: Record<string, (p: number) => number> = {
  'linear': (p) => p,
  'cubic.out': (p) => 1 - (1 - p) ** 3,
  'expo.out': (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  'back.out': (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  'elastica': (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 2 ** (-9 * p) * Math.sin((p * 8 - 0.75) * 2.0944) + 1),
};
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

/** Momentos de cada elemento, relativos ao início da cena. */
export function agenda(c: Cena) {
  const v = c.movimento.velocidade, atraso = c.movimento.atraso / 1000;
  const entrada = 0.5 / v;
  const palavras = c.texto.linha.trim() ? c.texto.linha.trim().split(/\s+/) : [];
  const inicioTexto = c.transicao.tipo === 'corte' ? 0.04 : c.transicao.duracao * 0.45;
  const tPalavras = palavras.map((_, i) => inicioTexto + i * atraso);
  const tDestaque = inicioTexto + palavras.length * atraso + (palavras.length ? 0.06 : 0);
  return { entrada, // no corte seco a imagem já vem chegando, para o primeiro quadro não ficar vazio
    tForma: c.transicao.tipo === 'corte' ? -0.16 : inicioTexto * 0.4, tImagem: c.transicao.tipo === 'corte' ? -0.1 : inicioTexto * 0.6 + 0.02, palavras, tPalavras, tDestaque, passoLetra: atraso * 0.32 };
}

export type Evento = { t: number; tipo: 'corte' | 'vento' | 'impacto' | 'toque' | 'sino'; forca: number; dur?: number };
export function eventos(r: Receita): Evento[] {
  const ev: Evento[] = [];
  for (const { cena: c, i, inicio } of linhaDoTempo(r).itens) {
    const a = agenda(c);
    if (c.transicao.tipo === 'corte' || i === 0) ev.push({ t: inicio, tipo: 'corte', forca: 0.8 });
    else ev.push({ t: inicio, tipo: 'vento', forca: 0.8, dur: c.transicao.duracao });
    if (c.imagem) ev.push({ t: inicio + Math.max(0, a.tImagem + 0.1 / c.movimento.velocidade), // nunca antes do corte
      tipo: 'impacto', forca: 0.55 + 0.25 * c.movimento.intensidade });
    a.tPalavras.forEach((t) => ev.push({ t: inicio + t, tipo: 'toque', forca: 0.4 }));
    if (c.texto.destaque.trim()) ev.push({ t: inicio + a.tDestaque, tipo: 'toque', forca: 1 });
    if (c.efeito === 'sino') ev.push({ t: inicio + a.tDestaque, tipo: 'sino', forca: 1 });
  }
  return ev.sort((x, y) => x.t - y.t);
}
