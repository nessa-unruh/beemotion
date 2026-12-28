// Pedaços de papel desenhados por código: rasgo irregular, borda clara e fita adesiva.
import { sorteio } from '../nucleo/tempo';
export type Recorte = 'tira' | 'circulo' | 'quadrado' | 'arco' | 'fita';
/** Devolve a tela e a margem em volta do papel. */
export function papelRasgado(tipo: Recorte, w: number, h: number, cor: string, semente: number, fator = 1, borda: 'rasgado' | 'tesoura' | 'limpo' = 'rasgado') {
  const mg = 26, c = document.createElement('canvas'); c.width = Math.ceil((w + mg * 2) * fator); c.height = Math.ceil((h + mg * 2) * fator); const g = c.getContext('2d')!, r = sorteio(semente); g.scale(fator, fator); g.translate(mg, mg);
  const pts: [number, number][] = [], lado = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11)); for (let i = 0; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
  if (tipo === 'circulo') { const n = Math.round((Math.PI * w) / 12); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([w / 2 + (Math.cos(a) * w) / 2, h / 2 + (Math.sin(a) * h) / 2]); } }
  else if (tipo === 'arco') { const n = Math.round((Math.PI * w) / 24); for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; pts.push([w / 2 + (Math.cos(a) * w) / 2, w / 2 + (Math.sin(a) * w) / 2]); } lado(w, w / 2, w, h); lado(w, h, 0, h); lado(0, h, 0, w / 2); }
  else { const k = () => (tipo === 'fita' || borda === 'limpo' ? 0 : (r() - 0.5) * Math.min(14, h * 0.07)); const q = [[k(), k()], [w + k(), k()], [w + k(), h + k()], [k(), h + k()]]; q.forEach((p, i) => lado(p[0], p[1], q[(i + 1) % 4][0], q[(i + 1) % 4][1])); }
  const amp = tipo === 'fita' ? 2.5 : Math.min(7, 2.5 + h * 0.012); let deriva = 0; const jit = pts.map(() => { deriva = deriva * 0.75 + (r() - 0.5) * amp; return deriva + (r() - 0.5) * amp * 0.7; });
  if (borda === 'limpo' && tipo !== 'fita') jit.fill(0); // estilete: reto e sem borda branca
  if (borda === 'tesoura' && tipo !== 'fita') { // tesoura: trechos retos com pequenas quinas
    const passo = tipo === 'tira' ? 14 : 9, forca = Math.min(15, 5 + Math.min(w, h) * 0.02), curvo = tipo === 'circulo' || tipo === 'arco', k = pts.map((_, i) => (i % passo ? null : (sorteio(semente * 3 + i)() - 0.5) * forca)); for (let i = 0; i < pts.length; i++) { const a = i - (i % passo), b = (a + passo) % pts.length, t = (i % passo) / passo, ka = k[a] ?? 0, kb = k[b] ?? 0; jit[i] = ka + (kb - ka) * t - (curvo ? Math.sin(t * Math.PI) * Math.min(w, h) * 0.012 : 0); }
  }
  const forma = (extra: number, s: number) => { g.beginPath(); pts.forEach(([x, y], i) => { const dx = x - w / 2, dy = y - h / 2, d = Math.hypot(dx, dy) || 1, k = jit[i] * s + extra; const X = x + (dx / d) * k, Y = y + (dy / d) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  if (tipo === 'fita') { g.globalAlpha = 0.62; forma(0, 1); g.fillStyle = cor; g.fill(); g.globalAlpha = 0.18; g.fillStyle = '#fff'; g.fillRect(4, h * 0.12, w - 8, h * 0.14); return { tela: c, margem: mg, fator }; }
  const claro = borda !== 'rasgado' ? 0 : tipo === 'tira' ? 4 : 9; if (claro) { forma(claro * 0.55, 1.5); g.fillStyle = '#fbf8f1'; g.fill(); } g.save(); forma(-claro * 0.45, claro ? 0.8 : 1); g.fillStyle = cor; g.fill(); g.clip();
  for (let i = 0; i < (w * h) / 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.07)'; const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate(r() * 3.1); g.fillRect(0, 0, 3 + r() * 13, 0.8 + r()); g.restore(); }
  const v = g.createLinearGradient(0, 0, w * 0.4, h); v.addColorStop(0, 'rgba(255,255,255,.10)'); v.addColorStop(1, 'rgba(0,0,0,.09)'); g.fillStyle = v; g.fillRect(-40, -40, w + 80, h + 80); g.restore(); return { tela: c, margem: mg, fator };
}
