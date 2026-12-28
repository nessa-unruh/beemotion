// ---------- Téo: a base de movimento é do motor; a cabeça, a roupa e a atuação são daqui ----------
const LISTRA = () => { g.fillStyle = '#e8481c'; g.fill(forma([[-110, -84], [0, -76], [110, -84], [110, -50], [0, -42], [-110, -50]], true, 0.7)); };
const RELOGIO = () => { chapado(caixa(-21, -8, 42, 16, 4), '#7a3d2b', '#4c2230', { linha: 6, tinta: TI }); chapado(oval(0, 0, 14, 14), '#fff8ec', '#cdbad6', { linha: 6, tinta: TI }); };
const teo = (p) => articulado.desenha({ ...P0, ...articulado.PARADO, y: CHAO, ...p }, { tinta: TI, camisa: p.molhado > 0.5 ? ['#eda820', '#b06a26'] : ['#ffc22e', '#d9862a'], calca: p.molhado > 0.5 ? ['#34509a', '#22316c'] : [CALCA, CALCA2], pele: [PELE, PELE2], cabeca: (q) => rosto(q), frente: LISTRA, punho: RELOGIO });
/** Passa por uma lista de poses: [instante em que chega, quanto demora, pose, curva]. */
const atua = (p, ...L) => { for (const [em_, dura, q, c = 'passa'] of L) if (lt > em_ - dura) p = articulado.pose(p, q, curva[c](passo(lt, em_ - dura, em_))); return p; };
const desloca = (p, dx) => ({ ...p, x: p.x + dx, peP: { ...p.peP, x: p.peP.x + dx }, peL: { ...p.peL, x: p.peL.x + dx } });
const media = (f) => { let s = 0; for (let i = -4; i <= 4; i++) s += f(lt + i * 0.05); return s / 9; };
const abertos = (n = 0) => ({ peP: { x: 0, y: 0, r: 0, chao: true }, peL: { x: 0, y: 0, r: 0, chao: true }, ...n });
/** Pés parados em x, separados por d de cada lado. rP levanta o calcanhar do pé de cá. */
const pes = (x, d = 40, rP = 0, rL = 0) => { const f = (X, r) => { const c = Math.cos(r), s = Math.sin(r), px = r > 0 ? 52 : -29; return { x: X + px - (px * c - 45 * s), y: 45 - (px * s + 45 * c), r, chao: true }; }; return { peP: f(x - d, rP), peL: f(x + d, rL) }; };
/** Fundo de susto: raios cheios, como página de quadrinho. */
function explode(a, b, x = 540, y = 900) { g.save(); g.setTransform(g.getTransform()); veu(1, a); g.restore(); raios(x, y, b, 0.95, { n: 14, giro: 26 }); raios(x, y, '#ffffff', 0.18, { n: 9, giro: -18 }); const q = g.createRadialGradient(x, y, 60, x, y, 760); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); }
const borrifo = (x, y, n, r, u, k = 1, r0 = 0) => { if (u <= 0 || u >= 1) return; plano(k, () => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + sorte(i) * 0.5, d = r0 + r * curva.chega(u) * (0.7 + 0.5 * sorte(i + 9)), q = gota(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + 160 * u * u, 20 * (1 - u * 0.7)); traco(q, 8, TI); pinta(q, '#a8e4ff'); } }); };
const poeira = (x, u, lado = 1, n = 4) => { if (u <= 0 || u >= 1) return; plano(1, (c) => { for (let i = 0; i < n; i++) { c.globalAlpha = 1 - u; const q = oval(x + lado * (20 + i * 36) * curva.chega(u), CHAO - 12 - i * 12 * u - 24 * u, 26 * (0.6 + u) - i * 2, 19 * (0.6 + u)); traco(q, 9, 'rgba(36,19,58,.55)'); pinta(q, '#fff1d6'); } }); };
const COMG = (o) => ({ atras: true, leva: (x, y) => em(x, y, o?.gi ?? 0.05, 1, 1, () => guarda(o?.ab ?? 1, { alto: 610, larg: 390, cabo: 40, ...o })) });

