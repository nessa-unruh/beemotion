// Rabiscos à mão, desenhados por código: aparecem sendo traçados e tremem de leve, como caneta em papel.
import { Container, Graphics } from 'pixi.js';
import { sorteio } from '../nucleo/tempo';
type P = [number, number];
const volta = (n: number, a0: number, a1: number, rx: number, ry: number, k = (_: number) => 1, cx = 0, cy = 0): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(t) * rx * k(i / n), cy + Math.sin(t) * ry * k(i / n)]; });
const reta = (a: P, b: P, n = 10, arco = 0): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = Math.sin(t * Math.PI) * arco; return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * s) / 100, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * s) / 100]; });
const T = Math.PI * 2;
/** Cada rabisco em uma caixa de -1 a 1. */
const TRACOS: Record<string, () => P[][]> = {
  'circulo-mao': () => [volta(60, -2.2, -2.2 + T * 1.12, 0.96, 0.94, (t) => 1 - t * 0.07), volta(50, -1.7, -1.7 + T * 0.72, 1, 0.98, (t) => 0.93 + t * 0.08)],
  'seta-mao': () => [reta([-0.95, -0.6], [0.85, 0.35], 16, 26), [...reta([0.3, 0.62], [0.88, 0.36], 5), ...reta([0.88, 0.36], [0.72, -0.35], 5)]],
  'estrela-mao': () => [Array.from({ length: 6 }, (_, i): P => { const t = -Math.PI / 2 + (i * 2 * T) / 5; return [Math.cos(t), Math.sin(t)]; }).flatMap((p, i, l) => (i ? reta(l[i - 1], p, 7) : []))],
  'raios-mao': () => Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * T, a = i % 2 ? 0.95 : 0.72; return reta([Math.cos(t) * 0.36, Math.sin(t) * 0.36], [Math.cos(t) * a, Math.sin(t) * a], 5); }),
  'xis-mao': () => [reta([-0.85, -0.85], [0.85, 0.85], 9, 6), reta([0.85, -0.8], [-0.8, 0.85], 9, -6)],
  'coracao-mao': () => [Array.from({ length: 41 }, (_, i): P => { const t = Math.PI + (i / 40) * T; return [(16 * Math.sin(t) ** 3) / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; })],
  espiral: () => [volta(80, 0, T * 3.1, 1, 1, (t) => 0.06 + t * 0.9)],
  ziguezague: () => [Array.from({ length: 13 }, (_, i): P => [-1 + (i / 12) * 2, i % 2 ? 0.8 : -0.8]).flatMap((p, i, l) => (i ? reta(l[i - 1], p, 4) : []))],
  sublinhado: () => [reta([-1, 0.25], [1, -0.35], 14, 1.2)],
  rabisco: () => [Array.from({ length: 90 }, (_, i): P => { const t = i / 89; return [-0.82 + t * 1.64 + Math.cos(t * T * 6) * 0.18, Math.sin(t * T * 6) * (0.85 - 0.3 * t)]; })],
};
export const ehMao = (tipo: string) => tipo in TRACOS && tipo !== 'sublinhado';
/** Devolve a função que desenha o rabisco até a fração p. `volta` troca o tremor. */
export function rabiscoMao(no: Container, tipo: string, w: number, h: number, cor: string, sem: number, espessura?: number) {
  const g = new Graphics(), tracos = TRACOS[tipo](), total = tracos.reduce((a, t) => a + t.length - 1, 0), esp = espessura ?? Math.max(7, Math.min(24, Math.min(w, h) * 0.055 + 3)); no.addChild(g); let ultimo = '';
  return (p: number, tremor: number) => {
    const n = Math.max(0, Math.min(1, p)) * total, k = `${n.toFixed(2)}|${tremor}`; if (k === ultimo) return; ultimo = k; g.clear(); if (n <= 0.02) return; const r = sorteio(sem * 7 + tremor * 131), amp = esp * 0.32; let feito = 0;
    for (const t of tracos) { const pts = t.map(([x, y]): P => [(x * w) / 2 + (r() - 0.5) * amp, (y * h) / 2 + (r() - 0.5) * amp]), q = Math.min(t.length - 1, n - feito); feito += t.length - 1; if (q <= 0) continue; const i = Math.floor(q); g.moveTo(...pts[0]); for (let j = 1; j <= i; j++) g.lineTo(...pts[j]); if (q > i) g.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (q - i), pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (q - i)); }
    g.stroke({ width: esp, color: cor, cap: 'round', join: 'round' });
  };
}
