// Luz de cena, filtros e formas de cenário. Tudo desenhado aqui: nenhuma imagem externa.
import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Cena, Item } from '../nucleo/receita'; import { limitar, sorteio } from '../nucleo/tempo';
const L = 1080, A = 1920;
const tela = (w: number, h: number, faz: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; faz(c.getContext('2d')!); return Texture.from(c, true); };
/** Escuro com um buraco de luz macio. `raio` e `borda` em fração da largura. */
const buraco = (cor: string, raio: number, borda: number) => tela(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 256 * raio, 128, 128, 256 * borda); for (let i = 0; i <= 10; i++) { const p = i / 10; q.addColorStop(p, cor + Math.round(255 * p * p * (3 - 2 * p)).toString(16).padStart(2, '0')); } g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
const FILTRO = { quente: ['#ffcf94', 0.5], frio: ['#8fb6ff', 0.55], sepia: ['#e2b880', 0.8], antigo: ['#e8cfa0', 0.62] } as const;
/** Põe a luz por cima do cenário e dos personagens, e por baixo do texto. */
export function iluminar(no: Container, bolha: Texture, d: Cena['iluminacao'], sem: number): (tl: number) => void {
  const { tipo, forca: F, x, y } = d, faz: ((tl: number) => void)[] = [], por = (t: Texture, w: number, h: number, px: number, py: number, a: number, modo: 'normal' | 'add' | 'multiply' = 'normal', tint = '#ffffff') => { const s = new Sprite(t); s.anchor.set(0.5); s.setSize(w, h); s.position.set(px, py); s.alpha = a; s.blendMode = modo; s.tint = tint; no.addChild(s); return s; };
  if (d.filtro !== 'nenhum') { const [cor, a] = FILTRO[d.filtro]; por(Texture.WHITE, L + 400, A + 400, 540, 960, a, 'multiply', cor); }
  const treme = (tl: number, v: number, n: number) => { const q = tl * v, i = Math.floor(q), f = q - i, r = (k: number) => sorteio(sem * 7 + k * 911 + n * 13)(); return r(i) + (r(i + 1) - r(i)) * f * f * (3 - 2 * f); };
  if (F > 0) switch (tipo) {
    case 'estudio': por(buraco('#000000', 0.2, 0.5), 3000, 3600, x, y, 0.55 * F); por(bolha, 1500, 1500, 230, 480, 0.2 * F, 'add', '#fff2dc'); por(bolha, 900, 1100, 1020, y + 260, 0.13 * F, 'add', '#ffc48a'); break;
    case 'galeria': { const s = por(buraco('#050403', 0.12, 0.4), 3400, 3600, x, y, Math.min(1, 0.95 * F)); const cone = tela(128, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,240,205,.75)'); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q; g.filter = 'blur(6px)'; g.beginPath(); g.moveTo(58, -10); g.lineTo(70, -10); g.lineTo(122, 250); g.lineTo(6, 250); g.fill(); }); const c = por(cone, 1300, y + 500, x, (y + 500) / 2 - 160, 0.26 * F, 'add'); faz.push((tl) => { const k = Math.sin(tl * 0.7) * 26; s.x = x + k; c.x = x + k * 0.6; c.rotation = k * 0.0006; }); break; }
    case 'janela': { por(Texture.WHITE, L + 400, A + 400, 540, 960, 0.5 * F, 'normal', '#0b0a10'); const v = tela(216, 384, (g) => { g.filter = 'blur(5px)'; g.fillStyle = '#ffe2ae'; g.transform(1, 0.34, -0.3, 1, 60, -10); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) g.fillRect(30 + i * 62, 60 + j * 84, 54, 74); }); const s = por(v, L * 1.25, A * 1.1, x, y - 60, 0.3 * F, 'add'), b = por(bolha, 1500, 1700, x - 260, y - 400, 0.2 * F, 'add', '#ffd9a0'); faz.push((tl) => { s.x = x + tl * 9 - 20; s.alpha = F * (0.26 + 0.06 * treme(tl, 1.1, 1)); b.alpha = F * (0.17 + 0.05 * treme(tl, 1.1, 2)); }); break; }
    case 'noite': { por(Texture.WHITE, L + 400, A + 400, 540, 960, Math.min(0.9, 0.74 * F), 'multiply', '#5d78c4'); por(buraco('#030612', 0.18, 0.5), 2900, 3600, x, y, 0.8 * F); por(bolha, 1500, 1500, 850, 200, 0.3 * F, 'add', '#a9c4ff'); break; }
    case 'vela': { const s = por(buraco('#070301', 0.08, 0.36), 3600, 3600, x, y, Math.min(1, 0.96 * F)), b = por(bolha, 1500, 1500, x, y, 0.4 * F, 'add', '#ff9a3c'); faz.push((tl) => { const k = treme(tl, 7, 1) * 0.6 + treme(tl, 13, 2) * 0.4; b.alpha = F * (0.28 + 0.24 * k); b.setSize(1400 + 240 * k); s.setSize(3300 + 420 * k, 3300 + 420 * k); s.x = x + (k - 0.5) * 18; }); break; }
    case 'entardecer': { por(Texture.WHITE, L + 400, A + 400, 540, 960, Math.min(1, 0.6 * F), 'multiply', '#ffc58a'); const b = por(bolha, 2100, 2100, 960, 420, 0.42 * F, 'add', '#ffb45e'); por(buraco('#2a0d06', 0.24, 0.56), 2900, 3600, x, y, 0.55 * F); faz.push((tl) => { b.x = 960 - tl * 12; }); break; }
  }
  if (d.filtro === 'antigo') { // risco e cintilação de película
    const v = por(buraco('#120a04', 0.26, 0.56), 2700, 3500, 540, 960, 0.7), g = new Graphics(); no.addChild(g); faz.push((tl) => { const q = Math.floor(tl * 12), r = sorteio(sem * 5 + q * 131); v.alpha = 0.6 + r() * 0.2; g.clear(); const n = r() < 0.55 ? 1 + Math.floor(r() * 2) : 0; for (let i = 0; i < n; i++) { const X = r() * L; g.moveTo(X, -20).lineTo(X + (r() - 0.5) * 30, A + 20).stroke({ width: 2 + r() * 2, color: '#fff3d8', alpha: 0.35 }); } for (let i = 0; i < 5; i++) g.circle(r() * L, r() * A, 2 + r() * 6); g.fill({ color: '#1b120a', alpha: 0.6 }); });
  }
  return (tl) => { for (const f of faz) f(tl); };
}

const misto = (a: string, b: string, k: number) => { const p = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** Peças de cenário e de cartoon. Devolve verdadeiro quando desenhou. `mexe` recebe o tempo. */
export function desenharCenario(no: Container, tipo: Item['forma'], w: number, h: number, cor: string, sem: number): ((tl: number) => void) | null {
  const g = new Graphics(), a = w / 2, b = h / 2, r = sorteio(sem + 9), escuro = misto(cor, '#000000', 0.2), claro = misto(cor, '#ffffff', 0.35); no.addChild(g); const nada = () => {};
  switch (tipo) {
    case 'nuvem': for (const [x, y, q] of [[-0.6, 0.35, 0.42], [-0.18, -0.1, 0.62], [0.3, 0.05, 0.52], [0.68, 0.42, 0.36]]) g.ellipse(x * a * 0.98, y * b, q * a * 0.62, q * b * 1.3); g.roundRect(-a * 0.86, b * 0.12, a * 1.76, b * 0.74, b * 0.37).fill(cor); return nada;
    case 'sol': { const z = new Graphics(); for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; z.moveTo(Math.cos(t) * a * 0.74, Math.sin(t) * a * 0.74).lineTo(Math.cos(t) * a * 0.96, Math.sin(t) * a * 0.96); } z.stroke({ width: a * 0.11, color: cor, cap: 'round' }); no.addChild(z); g.circle(0, 0, a * 0.6).fill(cor); g.circle(-a * 0.14, -a * 0.14, a * 0.38).fill({ color: claro, alpha: 0.5 }); return (tl) => { z.rotation = tl * 0.35; }; }
    case 'morro': { const n = 40; g.moveTo(-a, b); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(-a + w * u, b - h * Math.pow(Math.sin(Math.PI * (0.06 + u * 0.88)), 0.8) * (0.86 + 0.14 * Math.sin(u * 9 + sem))); } g.lineTo(a, b).closePath().fill(cor); for (let i = 0; i < 14; i++) { const u = 0.15 + r() * 0.7, y = b - h * (0.08 + r() * 0.5) * Math.sin(Math.PI * u), x = -a + w * u; g.moveTo(x - 13, y - 16).lineTo(x, y).lineTo(x + 10, y - 20); } g.stroke({ width: 6, color: escuro, cap: 'round', join: 'round' }); return nada; }
    case 'arvore': { const t = new Container(), f = new Graphics(); g.poly([-a * 0.13, b, -a * 0.08, -b * 0.1, a * 0.08, -b * 0.1, a * 0.15, b]).fill('#7a4b2c'); t.position.set(0, 0); t.addChild(f); no.addChild(t); for (const [x, y, q] of [[-0.45, -0.18, 0.48], [0.45, -0.22, 0.46], [0, -0.55, 0.6], [0, -0.12, 0.5]]) f.ellipse(x * a, y * b, q * a, q * b * 0.72); f.fill(cor); for (const [x, y, q] of [[-0.2, -0.68, 0.24], [0.4, -0.36, 0.17], [-0.5, -0.3, 0.16]]) f.ellipse(x * a, y * b, q * a, q * b * 0.6); f.fill({ color: claro, alpha: 0.55 }); return (tl) => { t.rotation = Math.sin(tl * 1.6 + sem) * 0.025; }; }
    case 'predio': { g.rect(-a, -b, w, h).fill(cor); g.rect(a * 0.62, -b, a * 0.38, h).fill({ color: escuro, alpha: 0.55 }); const nx = Math.max(2, Math.round(w / 78)), ny = Math.max(3, Math.round(h / 96)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.rect(-a + (w * (i + 0.26)) / nx, -b + (h * (j + 0.24)) / ny, (w / nx) * 0.48, (h / ny) * 0.46).fill(r() < 0.45 ? '#ffe39a' : escuro); return nada; }
    case 'casa': { g.poly([-a, -b * 0.1, 0, -b, a, -b * 0.1]).fill(misto(cor, '#5a1d10', 0.55)); g.rect(-a * 0.84, -b * 0.12, w * 0.84, h * 0.56).fill(cor); g.rect(-a * 0.16, b * 0.3, a * 0.36, b * 0.7).fill('#6b4028'); for (const x of [-0.6, 0.36]) { g.rect(x * a, b * 0.08, a * 0.3, b * 0.32).fill('#ffe39a'); g.rect(x * a, b * 0.08, a * 0.3, b * 0.32).stroke({ width: 8, color: '#ffffff' }); } return nada; }
    case 'explosao': { const n = 13, p: number[] = []; for (let i = 0; i < n * 2; i++) { const t = (i / (n * 2)) * Math.PI * 2 - 1.5, q = i % 2 ? 0.66 : 0.88 + r() * 0.12; p.push(Math.cos(t) * a * q, Math.sin(t) * b * q); } g.poly(p.map((v) => v * 1.08)).fill('#17120e'); g.poly(p).fill(cor); g.poly(p.map((v) => v * 0.8)).fill({ color: '#ffffff', alpha: 0.9 }); return nada; }
    case 'linhas-velocidade': return (tl) => { const q = Math.floor(tl * 12), s = sorteio(sem + q * 57); g.clear(); for (let i = 0; i < 11; i++) { const y = -b + h * ((i + s() * 0.8) / 11), x = -a + s() * a * 0.8, c = a * (0.5 + s() * 0.9); g.poly([x, y, x + c, y - 4 - s() * 5, x + c, y + 4 + s() * 5]); } g.fill({ color: cor, alpha: 0.9 }); };
    case 'gota': { g.moveTo(0, -b).bezierCurveTo(a * 0.35, -b * 0.25, a, b * 0.05, a, b * 0.42).bezierCurveTo(a, b * 0.82, a * 0.5, b, 0, b).bezierCurveTo(-a * 0.5, b, -a, b * 0.82, -a, b * 0.42).bezierCurveTo(-a, b * 0.05, -a * 0.35, -b * 0.25, 0, -b).fill(cor); g.ellipse(-a * 0.4, b * 0.35, a * 0.16, b * 0.24).fill({ color: '#ffffff', alpha: 0.6 }); return nada; }
  }
  g.destroy(); return null;
}
/** Deslocamento do caminho no instante: 0 é o lugar de repouso, 1 é o lugar aberto. */
export function andamento(k: Item['caminho'], tl: number, t0: number, dur: number, curva: (p: number) => number): { p: number; giro: number } {
  const ida = (de: number) => curva(limitar((tl - de) / k.duracao)), i = Math.max(t0, k.inicio);
  switch (k.tipo) {
    case 'abrir': return { p: ida(i), giro: 0 }; case 'fechar': return { p: 1 - ida(i), giro: 0 };
    case 'abrir-fechar': return { p: ida(i) - ida(Math.max(i + k.duracao, dur - k.duracao - 0.45)), giro: 0 };
    case 'girar': { const e = ida(i); return { p: 1 - e, giro: (1 - e) * Math.PI * 1.5 }; }
    case 'girar-abrir': { const e = ida(i); return { p: 1 + (1 - e) * 0.6, giro: (1 - e) * Math.PI * 1.5 }; }
    case 'aberto': return { p: 1, giro: 0 };
    case 'passar': return { p: limitar((tl - t0) / Math.max(0.2, dur - t0)) * 2 - 1, giro: 0 };
  }
  return { p: 0, giro: 0 };
}
