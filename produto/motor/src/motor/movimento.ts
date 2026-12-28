// Entrada, ênfase e saída. Funções puras do tempo, usadas pelo texto, pela imagem, pelas formas e pelos itens livres.
import type { Container } from 'pixi.js';
import type { Item, Parte } from '../nucleo/receita'; import { curvaDe, limitar, sorteio, suave } from '../nucleo/tempo'; import type { Peca } from './motor';
export type Mov = Pick<Item['entrada'], 'tipo' | 'direcao' | 'duracao' | 'intensidade' | 'curva' | 'bezier'>;
const LADOS = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] } as const;
/** Deslocamento do elemento quando falta `f` para chegar. `dist`: subir, queda e deslizar. */
export function entrada(m: Mov, f: number, dist: [number, number, number], lateral: 'esquerda' | 'direita', giro: number) {
  const I = m.intensidade, de = (auto: keyof typeof LADOS, d: number) => { const v = LADOS[m.direcao === 'auto' ? auto : m.direcao]; return { dx: v[0] * d * f * I, dy: v[1] * d * f * I }; }, o = { dx: 0, dy: 0, s: 1, r: 0, borrao: 0 };
  switch (m.tipo) {
    case 'subir-desfoque': Object.assign(o, de('baixo', dist[0])); o.borrao = f * Math.min(1, I * 1.2); o.r = giro * -0.13 * f * I; break;
    case 'impacto': o.s = 1 + f * I; o.borrao = f * 0.6 * Math.min(1, I); o.r = giro * 0.11 * f * I; break;
    case 'girar-queda': Object.assign(o, de('cima', dist[1])); o.r = giro * f * I; break;
    case 'deslizar': Object.assign(o, de(lateral, dist[2])); o.borrao = f * 0.35 * Math.min(1, I); break;
    case 'tracar': case 'crescer': o.s = Math.max(0, 1 - f * Math.min(1, 0.4 + I * 0.6)); break;
  }
  return o;
}
/** Letra, palavra ou tira de papel entrando. */
export function movimentar(pc: Peca, tl: number, escala: number, m: Mov, curva: (p: number) => number, sem: number) {
  const nada = m.tipo === 'nenhuma', bruto = nada ? (tl >= pc.t - 1e-6 ? 1 : 0) : limitar((tl - pc.t) / m.duracao), e = curva(bruto); pc.no.visible = bruto > 0; if (!pc.no.visible) return;
  const o = entrada(m, 1 - e, [150 * escala, 190 * escala, 380 * escala], 'esquerda', m.tipo === 'girar-queda' ? (pc.fase % 2 ? 0.6 : -0.6) : 0); let r = o.r;
  if (pc.giro !== undefined) { for (const l of (pc.no as any).letras ?? []) l.no.alpha = limitar((tl - l.t) * 14); r += pc.giro + (sorteio(sem * 13 + pc.fase * 97 + Math.floor(tl * 4) * 7)() - 0.5) * 0.014; }
  let x = pc.x, y = pc.y; if (pc.centro) { const [cx, cy] = pc.centro, dx = (x - cx) * o.s, dy = (y - cy) * o.s, co = Math.cos(o.r), se = Math.sin(o.r); x = cx + dx * co - dy * se; y = cy + dx * se + dy * co; } // bloco inteiro gira e cresce junto
  pc.no.position.set(x + o.dx, y + o.dy); pc.no.scale.set(Math.max(0, o.s), Math.max(0, o.s) * (pc.k ?? 1)); pc.no.rotation = r;
  const vis = nada ? 1 : m.tipo === 'surgir' ? limitar(e) : limitar(bruto * (pc.camadas.length ? 5 : 6)); if (!pc.camadas.length) { pc.no.alpha = vis; return; }
  const b = limitar(o.borrao) * 2; if (pc.sombra) pc.sombra.alpha = 0.75 * vis; pc.camadas[0].alpha = vis * limitar(1 - b); pc.camadas[1].alpha = vis * (1 - Math.min(1, Math.abs(b - 1))); pc.camadas[2].alpha = vis * limitar(b - 1);
}
/** Posição de repouso, ênfase contínua, opacidade e saída do elemento inteiro. */
export function envolver(no: Container, b: { x: number; y: number; rot: number; esc: number; px: number; py: number }, o: Pick<Parte, 'opacidade' | 'enfase' | 'saida'>, t0: number, fim: number, temFim: boolean, tl: number, tg: number, bt: number, sem: number, centro?: [number, number]) {
  const { tipo, intensidade: I, velocidade: v } = o.enfase, sai = o.saida; let dx = 0, dy = 0, s = 1, r = 0, a = o.opacidade; const q = Math.max(0, tl - t0), k = limitar(q * 2.5);
  const ru = (n: number) => { const x = q * 9 * v, i = Math.floor(x), f = suave(x - i), w = (z: number) => sorteio(sem * 31 + z * 7919 + n * 104729)() * 2 - 1; return w(i) + (w(i + 1) - w(i)) * f; };
  switch (tipo) {
    case 'pulsar': s += Math.exp(-(((tg / bt) * v) % 1) * 5) * 0.1 * I * k; break; case 'balancar': r += Math.sin(q * 4 * v) * 0.07 * I * k; break; case 'flutuar': dy += Math.sin(q * 2.4 * v) * 24 * I * k; dx += Math.sin(q * 1.5 * v) * 9 * I * k; break;
    case 'tremer': dx += ru(1) * 11 * I * k; dy += ru(2) * 11 * I * k; r += ru(3) * 0.02 * I * k; break; case 'girar': r += q * 1.1 * v * I; break; case 'respirar': s += Math.sin(q * 2.2 * v) * 0.045 * I * k; break; case 'piscar': a *= 1 - 0.8 * Math.min(1, I) * k * (0.5 - 0.5 * Math.cos(q * Math.PI * 2 * v)); break;
  }
  if (tipo === 'orbitar') { const an = q * 0.55 * v * I, [cx, cy] = centro ?? [540, 1200], x = b.x - cx, y = b.y - cy; dx += x * Math.cos(an) - y * Math.sin(an) - x; dy += x * Math.sin(an) + y * Math.cos(an) - y; }
  const temSaida = sai.tipo !== 'nenhuma'; no.visible = !((temFim || temSaida) && tl >= fim - 1e-6);
  if (temSaida && tl > fim - sai.duracao) {
    const p = limitar((tl - (fim - sai.duracao)) / sai.duracao), e = 1 - curvaDe(sai)(1 - p), J = sai.intensidade, lado = (auto: keyof typeof LADOS, d: number) => { const w = LADOS[sai.direcao === 'auto' ? auto : sai.direcao]; dx += w[0] * d * e * J; dy += w[1] * d * e * J; };
    switch (sai.tipo) { case 'sumir': a *= 1 - limitar(e); break; case 'encolher': s *= Math.max(0, 1 - e); break; case 'crescer': s *= 1 + e * 1.2 * J; a *= 1 - limitar(e); break; case 'deslizar': lado('direita', 1300); break; case 'cair': lado('baixo', 1700); r += e * 0.5 * J; break; }
  }
  no.pivot.set(b.px, b.py); no.position.set(b.x + dx, b.y + dy); no.scale.set(Math.max(0, b.esc * s)); no.rotation = b.rot + r; no.alpha = limitar(a);
}
