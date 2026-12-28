// ---------- a ação: parado, anda, para e olha a hora, corre, freia e pega o guarda-chuva ----------
const RAIZ = [[0.95, 0], [1.35, 56], [1.81, 244], [2.27, 432], [2.73, 611], [3.05, 672], [4.1, 672], [4.28, 648], [4.44, 696], [4.56, 796], [4.8, 1061], [5.04, 1336], [5.28, 1611], [5.52, 1886], [5.76, 2116], [6.15, 2201]];
const A = 0.5, B = 0.75, PP = [{ de: -9, ate: 0.98, X: -36, ponta: 0.6, sai: 0.14 }, { de: 1.35, ate: 1.89, X: 150, calc: 0.4, ponta: B }, { de: 2.27, ate: 2.78, X: 526, calc: 0.4, ponta: 0.6 }, { de: 3.05, ate: 4.34, X: 630, alto: 22, ponta: 0.6, sai: 0.09 }, { de: 4.56, ate: 4.71, X: 862, ponta: 0.95, sai: 0.09, alto: 60 }, { de: 5.04, ate: 5.19, X: 1406, ponta: 0.95, sai: 0.09, alto: 118 }, { de: 5.52, ate: 5.68, X: 1950, ponta: 0.8, sai: 0.09, alto: 118 }, { de: 5.98, ate: 99, X: 2158, alto: 60 }];
const PL = [{ de: -9, ate: 1.43, X: 36, ponta: B }, { de: 1.81, ate: 2.35, X: 338, calc: 0.4, ponta: B }, { de: 2.73, ate: 4.5, X: 714, calc: 0.35, ponta: 0.95, sai: 0.13 }, { de: 4.8, ate: 4.95, X: 1130, ponta: 0.95, sai: 0.09, alto: 112 }, { de: 5.28, ate: 5.43, X: 1681, ponta: 0.95, sai: 0.09, alto: 118 }, { de: 5.76, ate: 99, X: 2206, calc: 0.55, alto: 90, arrasta: 48 }];
const TOQUES = [1.35, 1.81, 2.27, 2.73, 3.05], CORRE = [4.56, 4.8, 5.04, 5.28, 5.52, 5.76];
/** Fase do passo: +1 quando o pé de cá toca na frente, -1 quando é o de lá. */
function fase(x) { const K = [[0.95, 0.0], [1.35, 1], [1.81, -1], [2.27, 1], [2.73, -1], [3.05, 0], [4.3, 0], [4.56, 1], [4.8, -1], [5.04, 1], [5.28, -1], [5.52, 1], [5.76, -1], [6, 0]]; return chaves(x, ...K.map(([a, b]) => [a, b, 'suave'])); }
const entre = (T, x) => { for (let i = 0; i < T.length - 1; i++) if (x >= T[i] && x < T[i + 1]) return (x - T[i]) / (T[i + 1] - T[i]); return -1; };
const peso = (x, a, b, c, d) => curva.suave(passo(x, a, b)) * (1 - curva.suave(passo(x, c, d)));
function pose(x) {
  const X = trilho(RAIZ, x), f = fase(x), fl = fase(x - 0.05), and = peso(x, 0.95, 1.25, 2.8, 3.1), cor_ = peso(x, 4.38, 4.52, 5.62, 5.82), ua = entre(TOQUES, x), uc = entre(CORRE, x), M = (a, b, k) => (Array.isArray(a) ? a.map((q, i) => mistura(q, b[i], k)) : mistura(a, b, k));
  const p = { x: X, quad: 214, vista: 0, inclina: 0, cabeca: 0.02 * Math.sin(x * 2.1), braP: [-0.2 + 0.02 * Math.sin(x * 3), 0.24], braL: [0.24 - 0.02 * Math.sin(x * 3), 0.26], cabx: 0, riso: 0.7, palp: 0.22, sobrY: 0.2, sobr: 0, olho: 1, iris: 1, abre: 0, olhar: [0.5, 0], estica: 1 + 0.008 * Math.sin(x * 3), pulo: 0, topete: 0 };
  const junta_ = (q, k) => { for (const c in q) p[c] = M(p[c], q[c], k); };
  // parado: olha para a câmera, para a frente e se inclina para começar
  p.olhar = x < 0.42 ? [-0.1, 0] : [0.75, 0]; p.quad -= 9 * peso(x, 0.55, 0.8, 0.85, 1.05); p.inclina = -0.05 * peso(x, 0.5, 0.75, 0.8, 0.95);
  if (and) junta_({ vista: 0.85, inclina: 0.07, quad: 205 - 9 * Math.cos((entre01(ua) - 0.22) * TAU), braP: [-0.6 * fl + 0.02, 0.42 - 0.26 * fl], braL: [0.6 * fl + 0.04, 0.42 + 0.26 * fl], cabeca: -0.03 + 0.045 * Math.cos((entre01(ua) - 0.42) * TAU), riso: 1, olhar: [0.7, 0] }, and);
  // olha a hora
  const h = peso(x, 3.1, 3.36, 3.92, 4.02); if (h) junta_({ vista: 0.45, braP: [0.42, 1.95], braL: [0.1, 0.3], cabeca: 0.14, olhar: [0.55, 0.85], riso: 0.1, palp: 0.3, quad: 211 }, h);
  // susto: encolhe, estica no ar, cai
  const s = peso(x, 3.92, 4.0, 4.2, 4.34); if (s) junta_({ vista: 0.5, braP: [-0.75, 0.95], braL: [1.0, 1.15], cabeca: -0.1, olho: 1.3, iris: 0.6, palp: 0, sobrY: 1.5, riso: -0.5, abre: 0.85, olhar: [0.3, 0], estica: 1.1, quad: 217 }, s); p.pulo = 62 * Math.sin(Math.PI * passo(x, 3.96, 4.2)); p.quad -= 24 * peso(x, 3.84, 3.93, 3.93, 3.99) + 30 * peso(x, 4.16, 4.24, 4.26, 4.34);
  // arma a corrida: corpo para trás, braço de cá na frente
  const w = peso(x, 4.18, 4.32, 4.38, 4.5); if (w) junta_({ vista: 0.8, inclina: -0.2, quad: 172, braP: [0.95, 1.35], braL: [-0.8, 1.2], olho: 1.12, abre: 0.25, sobrY: 0.8, olhar: [0.9, 0], estica: 0.95 }, w);
  if (cor_) junta_({ vista: 1, inclina: 0.4, cabx: 12, quad: 196 - 26 * Math.cos((entre01(uc) - 0.2) * TAU), braP: [-1.05 * fl - 0.12, 1.3 + 0.22 * fl], braL: [1.05 * fl - 0.12, 1.3 - 0.22 * fl], cabeca: 0.04 * Math.cos((entre01(uc) - 0.4) * TAU), olho: 1.12, abre: 0.5, riso: -0.2, sobrY: 0.9, olhar: [0.9, 0], palp: 0, estica: 1 }, cor_), (p.pulo += cor_ * 30 * Math.max(0, Math.sin(Math.PI * passo(entre01(uc), 0.48, 1))));
  // freia: corpo para trás, braços na frente, balança e para
  const z = peso(x, 5.68, 5.84, 6.1, 6.34); if (z) junta_({ vista: 0.9, inclina: -0.36, quad: 180, braP: [1.15, 0.5], braL: [1.45, 0.35], olho: 1.15, abre: 0.3, riso: -0.3, sobrY: 1, olhar: [0.8, 0.4] }, z); p.inclina += 0.06 * assenta(x - 6.3, 1.6, 5) * (x > 6.3 ? 1 : 0);
  // vê e abaixa para pegar
  const vi = peso(x, 6.05, 6.3, 6.9, 7.2); if (vi) junta_({ vista: 0.8, olhar: [0.7, 0.95], palp: 0.1, cabeca: 0.12, riso: 0.7, sobrY: 0.9 }, vi);
  const ab = peso(x, 6.45, 6.8, 6.95, 7.3); if (ab) junta_({ vista: 1, quad: 104, inclina: 0.95, cabeca: 0.05, braL: [-0.75, 0.6] }, ab);
  const so = curva.passa(passo(x, 7.0, 7.4), 1.3); if (x > 6.42) { const lon = curva.suave(passo(x, 6.42, 6.82)); p.alcance = lon * (1 - passo(x, 6.98, 7.0)); if (x > 6.98) { p.braP = M(p._pega ?? PEGA(), [1.08, 0.92], so); junta_({ vista: 0.35, riso: 1, olhar: [0.2, -0.3], palp: 0.18, sobrY: 0.7, inclina: -0.07, cabeca: -0.05 + 0.02 * Math.sin(x * 5), braL: [-0.1, 0.3] }, curva.suave(passo(x, 7.1, 7.45))); } }
  p.topete = -10 * cor_ - 16 * z + 9 * and * Math.sin(entre01(ua) * TAU) - 14 * s; p.quad -= 10 * assenta(x - 7.62, 2.4, 5);
  return p;
}
const ITEM = [2388, CHAO - 26]; let _pega = null;
/** Ângulos do braço no instante em que a mão chega ao cabo. */
function PEGA() { if (_pega) return _pega; const q = { ...PC, ...poseSem(6.9) }; return (_pega = alcanca(ombroDe(q), [ITEM[0] - q.x, ITEM[1] - CHAO])); }
const poseSem = (x) => pose(x); const ombroDe = (q) => { const v = q.vista, larg = 1 / Math.sqrt(q.estica), x = (-58 * (1 - v) - 8 * v) * larg, y = (-TRONCO + 28) * q.estica, T = q.inclina; return [x * Math.cos(T) - y * Math.sin(T), x * Math.sin(T) + y * Math.cos(T) - q.quad - 20]; };
cena('c1', () => {
  const p = pose(lt), md = (f) => { let s = 0; for (let i = -4; i <= 4; i++) s += f(lt + i * 0.05); return s / 9; }, cx = md((x) => trilho(RAIZ, x)) + vai(lt, 4.3, 4.9, 0, 120) - vai(lt, 5.5, 6.2, 0, 60) + 0; camera(540, mistura(1130, 1130, 0), chaves(lt, [0, 1.42], [1.0, 1.42], [1.7, 1.28], [2.9, 1.28], [3.4, 1.5], [4.1, 1.5], [4.7, 1.16], [5.6, 1.16], [6.4, 1.3], [8, 1.1])); if (lt > 5.76) sacode(5.78, 10, 0.4);
  lugar({ rolar: cx, trecho: 300, arv: 900, pos: 1500, solx: 830, soly: 420 }); const ox = 540 - cx; p.peP = pe(PP, lt); p.peL = pe(PL, lt); for (const f of [p.peP, p.peL]) { f.x += ox; } p.x += ox; p.y = CHAO;
  const alvo = [ITEM[0] + ox, ITEM[1]]; if (p.alcance > 0) { const q = alcanca((() => { const o = ombroDe({ ...PC, ...p }); return o; })(), [alvo[0] - p.x, alvo[1] - CHAO]); p.braP = p.braP.map((a, i) => mistura(a, q[i], p.alcance)); }
  const pego = lt >= 6.96, ab = curva.passa(passo(lt, 7.45, 7.68), 1.6), gi = mistura(Math.PI / 2 - 0.06, -0.17, curva.suave(passo(lt, 7.0, 7.42))); if (!pego) plano(1, () => em(alvo[0], alvo[1], Math.PI / 2 - 0.06, 1, 1, () => guarda(0, { alto: 560, larg: 370, cabo: 40 }))); else { p.leva = (x, y) => em(x, y, gi, 1, 1, () => guarda(Math.max(0, ab), { alto: mistura(560, 700, passo(lt, 7.0, 7.4)), larg: 370, cabo: 40 })); p.atras = lt > 7.26; p.mP = 'solta'; }
  corpo(p);
  for (const [t0, x, n] of [[5.78, 2226, 5], [4.46, 690, 3]]) { const u = (lt - t0) / 0.45; if (u > 0 && u < 1) plano(1, (c) => { for (let i = 0; i < n; i++) { c.globalAlpha = 1 - u; const q = oval(x + ox + (n > 4 ? 60 : -30) + (n > 4 ? 1 : -1) * (30 + i * 34) * curva.chega(u), CHAO - 14 - i * 12 * u - 26 * u, 24 * (0.6 + u) - i * 2, 18 * (0.6 + u)); pinta(q, '#fff1d6'); traco(q, 5, 'rgba(36,19,58,.5)'); } }); }
  luzQuente(0.6);
});
