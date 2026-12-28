// ---------- corpo articulado, visto de lado para andar e de três quartos para atuar ----------
// Sempre olha para a direita (vira = true espelha). Ângulos em radianos a partir do braço caído: positivo é para a frente.
// O cotovelo e o joelho só dobram para o lado certo, porque a dobra é um número positivo, nunca um ponto solto.
const COXA = 104, CANELA = 98, TORNO = 45, BRACO = 88, ANTE = 84, TRONCO = 168;
const CAMISA = '#ffc22e', CAMISA2 = '#d9862a', PELEL = '#c27a4d', PELEL2 = '#8f4a3c', CALCAL = '#31498f', CALCAL2 = '#22306a';
const ponta = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
/** Curva que passa pelos pontos [[t, valor], ...] sem voltar nem passar do ponto. */
function trilho(P, x) { const n = P.length; if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; const d = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); const m = P.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], u = (x - P[i][0]) / h, a = u * u * (3 - 2 * u); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (m[i] * u * (1 - u) ** 2 - m[i + 1] * u * u * (1 - u)); }
/** Tornozelo de um pé inclinado: ponta no chão quando r > 0, calcanhar no chão quando r < 0. */
function apoio(X, r) { const [px, py] = r > 0 ? [52, TORNO] : [-29, TORNO], c = Math.cos(r), s = Math.sin(r); return { x: X + px - (px * c - py * s), y: py - (px * s + py * c), r }; }
/** Pé no instante x. L = [{ de, ate, X, calc, ponta, alto }]: em cada apoio o pé fica parado em X; entre dois apoios ele voa. */
function pe(L, x) {
  let i = 0; while (i < L.length - 1 && x >= L[i + 1].de) i++; const a = L[i], b = L[i + 1], sai = a.sai ?? 0.16;
  const giro = (q, y) => (q.calc && y < q.de + 0.07 ? -q.calc * (1 - (y - q.de) / 0.07) : q.ponta && y > q.ate - sai ? q.ponta * curva.suave(entre01((y - q.ate + sai) / sai)) : 0), fica = (q, y) => apoio(q.X + (q.arrasta ? q.arrasta * curva.chega(passo(y, q.de, q.de + 0.4)) : 0), giro(q, y));
  if (!b || x <= a.ate) return { ...fica(a, x), chao: true };
  const u = passo(x, a.ate, b.de), p = fica(a, a.ate), q = fica(b, b.de), alto = b.alto ?? 30; return { x: mistura(p.x, q.x, mistura(u, curva.suave(u), 0.75)), y: mistura(p.y, q.y, curva.suave(u)) - alto * Math.sin(Math.PI * u ** 0.8), r: chaves(u, [0, p.r], [0.25, p.r * 1.15], [0.7, 0.12], [1, q.r]), chao: false };
}
/** Braço que leva a mão até um ponto, com o cotovelo para trás. Devolve [ângulo, dobra]. */
function alcanca(o, m) { const dx = m[0] - o[0], dy = m[1] - o[1], d = entre01(Math.hypot(dx, dy), 40, BRACO + ANTE - 1), A = Math.acos(entre01((BRACO ** 2 + d * d - ANTE ** 2) / (2 * BRACO * d), -1, 1)), C = Math.acos(entre01((BRACO ** 2 + ANTE ** 2 - d * d) / (2 * BRACO * ANTE), -1, 1)); return [Math.atan2(dx, dy) - A, Math.PI - C]; }
/** Membro com dobra firme e canto arredondado. */
function dobrado(a, j, b, w, claro, escuro, { corte = 1 } = {}) { const q = new Path2D(), i = [mistura(a[0], j[0], 0.62), mistura(a[1], j[1], 0.62)], f = [mistura(j[0], b[0], 0.38), mistura(j[1], b[1], 0.38)]; q.moveTo(...a); q.lineTo(...i); q.quadraticCurveTo(...j, ...f); q.lineTo(...b); traco(q, w + 17, TI); traco(q, w, escuro); g.save(); g.translate(-w * 0.1, -w * 0.08); traco(q, w * 0.74, claro); g.restore(); }
const PC = { x: 0, quad: 214, vista: 0, inclina: 0, cabeca: 0, estica: 1, pulo: 0, braP: [-0.16, 0.22], braL: [0.18, 0.24], mP: 'solta', mL: 'solta', peP: null, peL: null, leva: null, relogio: true, cabx: 0 };
/** P é o lado de cá, perto da câmera. L é o lado de lá, atrás do corpo. */
function corpo(o) {
  const p = { ...P0, ...PC, ...o }, v = p.vista, qP = -30 * (1 - v) - 3, qL = 30 * (1 - v) + 3, L2 = COXA + CANELA - 1.5; let H = p.quad + 20;
  for (const [f, q] of [[p.peP, qP], [p.peL, qL]]) if (f.chao) { const dx = f.x - p.x - q; H = Math.min(H, TORNO - f.y + Math.sqrt(Math.max(0, L2 * L2 - dx * dx))); } // o quadril desce; o pé nunca sai do chão
  const larg = 1 / Math.sqrt(p.estica); plano(1, () => { const k = entre01(1 - p.pulo / 260, 0.45, 1); g.fillStyle = `rgba(36,19,58,${0.42 * k})`; g.fill(oval(p.x, p.y + 6, 150 * k, 20 * k)); });
  plano(1, () => em(p.x, p.y - p.pulo, 0, 1, 1, () => {
    const perna = (f, q, longe) => { const a = [q, -H], t0 = [f.x - p.x, f.y - TORNO], d = entre01(Math.hypot(t0[0] - a[0], t0[1] - a[1]), 30, L2), an = Math.atan2(t0[0] - a[0], t0[1] - a[1]), j = an + Math.acos(entre01((COXA ** 2 + d * d - CANELA ** 2) / (2 * COXA * d), -1, 1)), jo = ponta(a, j, COXA), fim = [a[0] + Math.sin(an) * d, a[1] + Math.cos(an) * d]; em(fim[0], fim[1], f.r, 1, 1, () => { chapado(caixa(-15, -14, 30, 40, 8), longe ? '#d8c2c4' : '#fff4e2', '#b9a0b4', { linha: 7, tinta: TI }); sapato(0, 31.5, 0, 0.9); }); dobrado(a, jo, [mistura(jo[0], fim[0], 0.86), mistura(jo[1], fim[1], 0.86)], 54, longe ? CALCAL : CALCA, longe ? CALCAL2 : CALCA2); };
    const T = p.inclina, oP = [-58 * (1 - v) - 8 * v, -TRONCO + 28], oL = [58 * (1 - v) + 14 * v, -TRONCO + 28], gira = ([x, y]) => [x * larg * Math.cos(T) - y * p.estica * Math.sin(T), x * larg * Math.sin(T) + y * p.estica * Math.cos(T) - H];
    const braco = (om, [a, d], mao, longe) => { const c = ponta(om, a, BRACO), m = ponta(c, a + d, ANTE), cl = longe ? PELEL : PELE, es = longe ? PELEL2 : PELE2; if (!longe && p.leva && !p.atras) p.leva(m[0], m[1]); dobrado(om, c, m, 34, cl, es); const e = ponta(om, a, 40), q = new Path2D(); q.moveTo(...om); q.lineTo(...e); traco(q, 73, TI); traco(q, 56, longe ? CAMISA2 : CAMISA2); g.save(); g.translate(-5, -4); traco(q, 42, longe ? '#e39d2b' : CAMISA); g.restore(); if (!longe && p.relogio) { const w = ponta(c, a + d, ANTE * 0.42); em(w[0], w[1], -(a + d), 1, 1, () => { chapado(caixa(-21, -8, 42, 16, 4), '#7a3d2b', '#4c2230', { linha: 6, tinta: TI }); chapado(oval(0, 0, 14, 14), '#fff8ec', '#cdbad6', { linha: 6, tinta: TI }); }); } maozinha(m[0], m[1], Math.PI - (a + d), mao, longe ? -1 : 1); };
    const omP = gira(oP), omL = gira(oL), res = (b, o) => (b.alvo ? alcanca(o, [b.alvo[0] - p.x, b.alvo[1] - p.y + p.pulo]) : b);
    if (p.leva && p.atras) { const [a, d] = res(p.braP, omP), m = ponta(ponta(omP, a, BRACO), a + d, ANTE); p.leva(m[0], m[1]); } // passa por trás da cabeça
    braco(omL, res(p.braL, omL), p.mL, true); perna(p.peL, qL, true); perna(p.peP, qP, false);
    em(0, -H, T, larg, p.estica, () => {
      const m = (a, b) => mistura(a, b, v), r = Math.sin(t * 3) * 2.5; chapado(forma([[-m(74, 56), -26], [m(74, 58), -26], [m(76, 58), 18], [m(52, 42), 46], [-m(52, 42), 46], [-m(76, 58), 18]], true, 0.7), CALCA, CALCA2, { linha: 8, tinta: TI });
      chapado(forma([[-m(48, 36), -TRONCO], [m(48, 36), -TRONCO], [m(78, 56), -TRONCO + 34], [m(80, 70) + r, -70], [m(82, 72) + r, -26], [m(74, 58), -2], [0, 6], [-m(74, 56), -2], [-m(82, 56) - r, -26], [-m(78, 54), -70], [-m(78, 56), -TRONCO + 34]], true, 0.75), CAMISA, CAMISA2, { linha: 9, tinta: TI, dx: -20, dy: -8, dentro: () => { g.fillStyle = '#e8481c'; g.fill(forma([[-110, -84], [0, -76], [110, -84], [110, -50], [0, -42], [-110, -50]], true, 0.7)); } });
      const nx = m(4, 14) + p.cabx; chapado(caixa(nx - 24, -TRONCO - 26, 48, 40, 14), PELE, PELE2, { linha: 8, tinta: TI }); em(nx, -TRONCO - 22, -T * 0.75 + p.cabeca, p.cab / larg, p.cab / p.estica, () => rosto(p));
    });
    braco(omP, res(p.braP, omP), p.mP, false);
  }));
}
