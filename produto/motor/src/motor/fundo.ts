// Textura e luz do fundo. Cada função devolve o movimento, que é só função do tempo.
import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import type { Cena } from '../nucleo/receita'; import { sorteio } from '../nucleo/tempo';
const L = 1080, A = 1920, parado = () => {};
export function textura(no: Container, tipo: Cena['textura'], traco: string, claro: string, sem: number, cy: number): (tl: number) => void {
  if (tipo === 'nenhuma') return parado; const g = new Graphics(), r = sorteio(sem + 77); no.addChild(g);
  switch (tipo) {
    case 'pontos': for (let y = -120, k = 0; y < A + 120; y += 60, k++) for (let x = -120 + (k % 2) * 30; x < L + 120; x += 60) g.circle(x, y, 7 + 10 * Math.max(0, y / A)); g.fill(claro); g.alpha = 0.2; return (tl) => { g.position.set((tl * 22) % 60, 0); };
    case 'linhas': for (let x = -A; x < L + 400; x += 84) g.poly([x, A + 100, x + A + 100, 0 - 100, x + A + 130, -100, x + 30, A + 100]); g.fill(claro); g.alpha = 0.13; return (tl) => { g.position.x = -((tl * 34) % 84); };
    case 'quadriculado': for (let x = -90; x < L + 90; x += 90) g.rect(x, -90, 3, A + 180); for (let y = -90; y < A + 90; y += 90) g.rect(-90, y, L + 180, 3); g.fill(traco); g.alpha = 0.17; return (tl) => { g.position.set((tl * 12) % 90, (tl * 12) % 90); };
    case 'raios': { const n = 22, R = 2300; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; g.poly([0, 0, Math.cos(a) * R, Math.sin(a) * R, Math.cos(b) * R, Math.sin(b) * R]); } g.fill(claro); g.alpha = 0.2; g.position.set(540, cy); return (tl) => { g.rotation = tl * 0.09; }; }
    default: { // papel amassado: dobras e fibras
      for (let i = 0; i < 9; i++) { let x = r() * L, y = r() * A, a = r() * 6.28; const pts = [x, y]; for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 170; y += Math.sin(a) * 170; pts.push(x, y); } g.poly(pts, false).stroke({ width: 3, color: traco, alpha: 0.13 }); const c = pts.map((v, k) => v + (k % 2 ? 4 : 3)); g.poly(c, false).stroke({ width: 4, color: '#ffffff', alpha: 0.5 }); }
      for (let i = 0; i < 420; i++) { const x = r() * L, y = r() * A, a = r() * 6.28, c = 6 + r() * 20; g.moveTo(x, y).lineTo(x + Math.cos(a) * c, y + Math.sin(a) * c); } g.stroke({ width: 1.6, color: traco, alpha: 0.2 }); return parado;
    }
  }
}
export function luzes(no: Container, bolha: Texture, forca: number, cores: string[], x: number, y: number): (tl: number) => void {
  if (forca <= 0) return parado; const s = cores.map((cor, i) => { const b = new Sprite(bolha); b.anchor.set(0.5); b.tint = cor; b.blendMode = 'add'; b.setSize(i ? 1200 : 1900); no.addChild(b); return b; });
  return (tl) => { s[0].position.set(x, y); s[0].alpha = Math.min(1, forca * (0.62 + 0.1 * Math.sin(tl * 2.4))); s[1].position.set(x + Math.cos(tl * 0.7) * 420, y - 520 + Math.sin(tl * 0.9) * 160); s[1].alpha = Math.min(1, forca * 0.42); };
}
