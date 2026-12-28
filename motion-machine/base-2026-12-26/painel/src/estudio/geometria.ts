// Contas do arrastar, sem DOM. Tudo em pixels da receita (1080x1920).
import { LIMITES } from '../motor';
import { limitar } from '../comum/util';
export type Caixa = { alvo: string; x: number; y: number; largura: number; altura: number; rotacao: number };
export type Guia = { eixo: 'x' | 'y'; em: number };
export const ENCAIXE = 14;
export function unir(cs: Caixa[]): Caixa { const x0 = Math.min(...cs.map((c) => c.x - c.largura / 2)), x1 = Math.max(...cs.map((c) => c.x + c.largura / 2)), y0 = Math.min(...cs.map((c) => c.y - c.altura / 2)), y1 = Math.max(...cs.map((c) => c.y + c.altura / 2)); return { ...cs[0], x: (x0 + x1) / 2, y: (y0 + y1) / 2, largura: x1 - x0, altura: y1 - y0, rotacao: 0 }; }
/** Devolve o deslocamento corrigido e as guias a desenhar. Cada eixo encaixa na linha mais próxima. */
export function encaixar(c: Caixa, dx: number, dy: number, outras: Caixa[], solto: boolean, f = { largura: 1080, altura: 1920 }): { dx: number; dy: number; guias: Guia[] } {
  if (solto) return { dx, dy, guias: [] };
  const guias: Guia[] = [], eixo = (e: 'x' | 'y', d: number) => {
    const p = e === 'x' ? c.x : c.y, m = (e === 'x' ? c.largura : c.altura) / 2, bordas = e === 'x' ? [60, f.largura - 60] : f.largura / f.altura < 0.7 ? [297, f.altura - 422] : [f.altura * 0.05, f.altura * 0.95], centros = [e === 'x' ? f.largura / 2 : f.altura / 2, ...outras.map((o) => (e === 'x' ? o.x : o.y))]; let melhor = ENCAIXE, saida = d, em = NaN;
    const tentar = (linha: number, ponto: number) => { const f = linha - (ponto + d); if (Math.abs(f) < melhor) { melhor = Math.abs(f); saida = d + f; em = linha; } };
    centros.forEach((l) => tentar(l, p)); bordas.forEach((l) => { tentar(l, p - m); tentar(l, p + m); }); if (!isNaN(em)) guias.push({ eixo: e, em }); return saida;
  };
  return { dx: eixo('x', dx), dy: eixo('y', dy), guias };
}
export const preso = (k: keyof typeof LIMITES, v: number, casas = 0) => +limitar(v, LIMITES[k][0], LIMITES[k][1]).toFixed(casas);
export const giro = (graus: number, solto: boolean) => { let r = ((graus + 540) % 360) - 180; if (!solto) { const m = Math.round(r / 15) * 15; if (Math.abs(r - m) < 3) r = m; } return preso('rotacao', r); };
