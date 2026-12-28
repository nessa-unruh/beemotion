// Formas dos itens livres, centradas em 0,0. Devolve a parte que gira sozinha, quando existe.
import { Container, Graphics } from 'pixi.js'; import type { Item } from '../nucleo/receita';
export function desenharForma(no: Container, tipo: Item['forma'], w: number, h: number, cor: string): Container | undefined {
  const g = new Graphics(), a = w / 2, b = h / 2; no.addChild(g);
  switch (tipo) {
    case 'circulo': g.ellipse(0, 0, a, b).fill(cor); break;
    case 'quadrado': g.rect(-a, -b, w, h).fill(cor); break;
    case 'arco': { const r = Math.min(a, h); g.moveTo(-a, b).lineTo(-a, -b + r); for (let i = 0; i <= 40; i++) { const t = Math.PI + (i / 40) * Math.PI; g.lineTo(Math.cos(t) * a, -b + r + Math.sin(t) * r); } g.lineTo(a, b).closePath().fill(cor); break; }
    case 'linha': { const e = Math.min(h, w * 0.15); g.roundRect(-a, -e / 2, w, e, e / 2).fill(cor); break; }
    case 'seta': { const c = Math.min(w * 0.5, h), e = h * 0.18; g.poly([-a, -e, a - c, -e, a - c, -b, a, 0, a - c, b, a - c, e, -a, e]).fill(cor); break; }
    case 'estrela': g.poly(Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? 0.45 : 1; return [Math.cos(t) * a * k, Math.sin(t) * b * k]; }).flat()).fill(cor); break;
    case 'triangulo': g.poly([0, -b, a, b, -a, b]).fill(cor); break;
    case 'anel': { const e = Math.min(w, h) * 0.12; g.ellipse(0, 0, a - e / 2, b - e / 2).stroke({ width: e, color: cor }); break; }
    case 'balao': { const r = Math.min(a, b) * 0.4, d = h * 0.2; g.roundRect(-a, -b, w, h - d, r).fill(cor).poly([-a * 0.5, b - d - 2, -a * 0.1, b - d - 2, -a * 0.55, b]).fill(cor); break; }
    case 'raios': { g.ellipse(0, 0, a * 0.62, b * 0.62).fill(cor); const r = new Graphics(), k = b / a, z = new Container(); for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2, u = 0.055, r1 = a * 0.7, r2 = a * (i % 2 ? 0.86 : 1), P = (x: number, q: number) => [Math.cos(x) * q, Math.sin(x) * q]; r.poly([...P(t - u, r1), ...P(t - u * 0.8, r2), ...P(t + u * 0.8, r2), ...P(t + u, r1)]); } r.fill(cor); z.scale.set(1, k); z.addChild(r); no.addChild(z); return r; }
  }
}
