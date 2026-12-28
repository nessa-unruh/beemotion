// ---------- personagem articulado ----------
// Base de movimento para personagem desenhado por código. Olha para a direita; vira: true espelha.
// Ângulo de braço em radianos a partir do braço caído: positivo é para a frente. A dobra é sempre um número positivo, então cotovelo e joelho nunca viram ao contrário.
// Lado P é o de cá, perto da câmera. Lado L é o de lá, atrás do corpo.
const articulado = (() => {
  const M = { coxa: 104, canela: 98, torno: 45, braco: 88, ante: 84, tronco: 168 }, PERNA = M.coxa + M.canela - 1.5;
  const ponta = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l], angulo = (a, b, d) => Math.acos(entre01((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  /** Curva que passa pelos pontos [[t, valor], ...] sem voltar nem passar do ponto. */
  function trilho(P, x) { const n = P.length; if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; const d = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); const m = P.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], u = (x - P[i][0]) / h, a = u * u * (3 - 2 * u); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (m[i] * u * (1 - u) ** 2 - m[i + 1] * u * u * (1 - u)); }
  // pé inclinado: gira na ponta quando r > 0, no calcanhar quando r < 0
  function apoio(X, r) { const px = r > 0 ? 52 : -29, py = M.torno, c = Math.cos(r), s = Math.sin(r); return { x: X + px - (px * c - py * s), y: py - (px * s + py * c), r }; }
  /** Pé no instante x. L = [{ de, ate, X, calc, ponta, sai, alto, arrasta }]: em cada apoio o pé fica parado em X do mundo; entre dois apoios ele voa em arco. */
  function pe(L, x) {
    let i = 0; while (i < L.length - 1 && x >= L[i + 1].de) i++; const a = L[i], b = L[i + 1];
    const giro = (q, y) => { const s = q.sai ?? 0.16; return q.calc && y < q.de + 0.07 ? -q.calc * (1 - (y - q.de) / 0.07) : q.ponta && y > q.ate - s ? q.ponta * curva.suave(entre01((y - q.ate + s) / s)) : 0; }, fica = (q, y) => apoio(q.X + (q.arrasta ? q.arrasta * curva.chega(passo(y, q.de, q.de + 0.4)) : 0), giro(q, y));
    if (!b || x <= a.ate) return { ...fica(a, x), chao: true };
    const u = passo(x, a.ate, b.de), p = fica(a, a.ate), q = fica(b, b.de); return { x: mistura(p.x, q.x, mistura(u, curva.suave(u), 0.75)), y: mistura(p.y, q.y, curva.suave(u)) - (b.alto ?? 30) * Math.sin(Math.PI * u ** 0.8), r: chaves(u, [0, p.r], [0.25, p.r * 1.15], [0.7, 0.12], [1, q.r]), chao: false };
  }
  /** Planeja um trajeto a pé, com o pé preso no chão em cada apoio. Sai de parado em t0, no ponto x0. `para`: termina parado; em corrida, freia. Devolve { x(t), peP(t), peL(t), fase(t), u(t), forca(t), fim, xFim }. */
  function passeio({ t0 = 0, x0 = 0, passos = 4, corre = false, largura = corre ? 350 : 220, tempo = corre ? 0.25 : 0.48, para = true } = {}) {
    const A = largura / 2, frente = corre ? largura * 0.27 : A, ap = corre ? 0.16 : tempo + 0.07, ini = t0 + (corre ? 0.2 : 0.42), P = [{ de: -99, ate: t0 + 0.06, X: x0 - 33, ponta: 0.7, sai: 0.12 }], L = [{ de: -99, ate: corre ? ini - 0.05 : ini + 0.07, X: x0 + 33, ponta: corre ? 0.95 : 0.8, sai: 0.14 }], raiz = [[t0, x0]], fs = [[t0, 0]], toques = [];
    for (let k = 0; k < passos; k++) { const T = ini + k * tempo, R = x0 + (corre ? largura * 0.5 : A * 0.62) + k * largura; toques.push(T); raiz.push([T, R]); fs.push([T, k % 2 ? -1 : 1]); (k % 2 ? L : P).push({ de: T, ate: T + ap, X: R + frente, calc: corre ? 0.1 : 0.45, ponta: corre ? 1.05 : 0.85, sai: corre ? 0.11 : 0.17, alto: corre ? 125 : 34 }); }
    const T = toques.at(-1), F = passos % 2 ? P : L, O = passos % 2 ? L : P, u = F.at(-1), dir = passos % 2 ? 1 : -1; let fim = T, xFim = raiz.at(-1)[1];
    if (para && !corre) { xFim = u.X - dir * 33; u.ate = 1e4; u.ponta = 0; fim = T + 0.36; O.at(-1).ponta = 0.7; O.push({ de: fim, ate: 1e4, X: xFim - dir * 33, alto: 26 }); raiz.push([fim + 0.06, xFim]); fs.push([fim, 0]); toques.push(fim); }
    else if (para) { u.ate = 1e4; u.ponta = 0; u.calc = 0.55; u.arrasta = 60; u.X += 40; xFim = u.X + 60 - dir * 33 - 14; fim = T + 0.42; O.push({ de: T + 0.24, ate: 1e4, X: xFim - dir * 33, alto: 60 }); raiz.push([fim, xFim]); fs.push([T + 0.24, 0]); toques.push(T + 0.24); }
    const solta = !para, acaba = solta ? 1e4 : corre ? T - 0.02 : T + 0.1, anda = (x) => { let i = 0; while (i < toques.length - 1 && x >= toques[i + 1]) i++; return x < toques[0] ? entre01((x - toques[0] + tempo) / tempo) : entre01((x - toques[i]) / ((toques[i + 1] ?? toques[i] + tempo) - toques[i])); };
    return { x0, corre, largura, tempo, toques, fim, xFim, x: (x) => (solta && x > T ? xFim + ((x - T) / tempo) * largura : trilho(raiz, x)), peP: (x) => pe(P, x), peL: (x) => pe(L, x), fase: (x) => chaves(x, ...fs.map(([a, b]) => [a, b, 'suave'])), u: anda, forca: (x) => curva.suave(passo(x, t0, t0 + (corre ? 0.16 : 0.3))) * (1 - curva.suave(passo(x, acaba, acaba + (corre ? 0.16 : 0.28)))), freia: (x) => (para && corre ? curva.suave(passo(x, T - 0.06, T + 0.1)) * (1 - curva.suave(passo(x, T + 0.4, T + 0.66))) : 0) };
  }
  const PARADO = { x: CX, y: ALT * 0.8125, s: 1, vira: false, quadril: 234, vista: 0, inclina: 0, cabeca: 0, pescoco: 0, estica: 1, pulo: 0, braP: [-0.2, 0.24], braL: [0.24, 0.26], maoP: 'fechada', maoL: 'fechada', leva: null, atras: false, sombra: 0.42 };
  /** Mistura duas poses: números e listas de números andam juntos; o resto troca na metade. */
  function pose(p, q, k) { const r = { ...p }; if (k <= 0) return r; for (const c in q) { const a = p[c], b = q[c]; r[c] = typeof a === 'number' && typeof b === 'number' ? mistura(a, b, k) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mistura(v, b[i], k)) : a === undefined || k > 0.5 ? b : a; } return r; }
  /** Põe a pessoa andando ou correndo em um passeio. `vivo` aumenta o exagero: 0.5 contido, 1 normal, 1.4 muito cartoon. Com `vira: true`, vai para a esquerda a partir de x0. Devolve a pose com x e pés já no lugar. */
  function vai_(p, W, x, { vivo = 1 } = {}) {
    const f = W.fase(x - 0.05), u = W.u(x), k = W.forca(x), o = (d) => Math.cos((u - d) * TAU); let q;
    if (W.corre) q = { vista: 1, inclina: 0.26 + 0.12 * vivo, quadril: 210 - 26 * o(0.24), braP: [-1.02 * vivo * f - 0.34, 1.22 - 0.1 * f], braL: [1.02 * vivo * f - 0.34, 1.22 + 0.1 * f], cabeca: 0.08 * vivo * o(0.42), estica: 1 - 0.07 * vivo * o(0.26), pescoco: 12 };
    else q = { vista: 0.9, inclina: 0.06 + 0.04 * vivo * o(0.1), quadril: 219 - 13 * o(0.22), braP: [-0.85 * vivo * f + 0.02, 0.45 - 0.34 * f], braL: [0.85 * vivo * f + 0.04, 0.45 + 0.34 * f], cabeca: -0.03 + 0.07 * vivo * o(0.45), estica: 1 - 0.035 * vivo * o(0.24) };
    let r = pose(p, q, k); if (W.corre) { r.pulo = (r.pulo || 0) + k * 40 * vivo * Math.max(0, Math.sin(Math.PI * passo(u, 0.6, 1))) * (x > W.toques[0] ? 1 : 0); const z = W.freia(x); r = pose(r, { vista: 0.9, inclina: -0.44, quadril: 192, estica: 0.97, braP: [1.2, 0.5], braL: [1.5, 0.35], cabeca: -0.05 }, z); }
    const e = r.vira ? (f) => ({ ...f, x: 2 * W.x0 - f.x }) : (f) => f; return { ...r, ...e({ x: W.x(x) }), peP: e(W.peP(x)), peL: e(W.peL(x)) };
  }
  /** Dois pés juntos, parados em x. */
  const plantado = (x) => ({ peP: { x: x - 33, y: 0, r: 0, chao: true }, peL: { x: x + 33, y: 0, r: 0, chao: true } });
  function ombro(p, lado) { const v = p.vista, l = 1 / Math.sqrt(p.estica), x = (lado === 'P' ? -58 * (1 - v) - 8 * v : 58 * (1 - v) + 14 * v) * l, y = (-M.tronco + 36) * p.estica, T = p.inclina; return [x * Math.cos(T) - y * Math.sin(T), x * Math.sin(T) + y * Math.cos(T) - p.quadril]; }
  /** Ângulos do braço para a mão chegar a um ponto do mundo. `longe` > 0 diz quantos pixels faltam: abaixe o quadril ou chegue mais perto. */
  function alcanca(p, lado, alvo) { p = { ...PARADO, ...p }; const o = ombro(p, lado), dx = ((alvo[0] - p.x) * (p.vira ? -1 : 1)) / p.s - o[0], dy = (alvo[1] - p.y + p.pulo) / p.s - o[1], D = Math.hypot(dx, dy), d = entre01(D, 40, M.braco + M.ante - 1), r = [Math.atan2(dx, dy) - angulo(M.braco, d, M.ante), Math.PI - angulo(M.braco, M.ante, d)]; r.longe = Math.max(0, D - d); return r; }
  function dobrado(a, j, b, w, [claro, escuro], tinta) { const q = new Path2D(), i = [mistura(a[0], j[0], 0.62), mistura(a[1], j[1], 0.62)], f = [mistura(j[0], b[0], 0.38), mistura(j[1], b[1], 0.38)]; q.moveTo(...a); q.lineTo(...i); q.quadraticCurveTo(...j, ...f); q.lineTo(...b); traco(q, w + 17, tinta); traco(q, w, escuro); g.save(); g.translate(-w * 0.1, -w * 0.08); traco(q, w * 0.74, claro); g.restore(); }
  function mao(x, y, giro, tipo, lado, [c, e], tinta) { const o = { linha: 7, tinta, dx: -7, dy: -6 }, dedo = (p, w) => membro(p, w, c, e, { linha: 7, tinta }); em(x, y, giro, lado, 1, () => {
    if (tipo === 'aberta') { for (const [a, l] of [[-0.8, 50], [-0.25, 62], [0.28, 60]]) dedo([[Math.sin(a) * 14, -Math.cos(a) * 16], [Math.sin(a) * l, -Math.cos(a) * l]], 23); dedo([[18, 8], [50, -6]], 22); chapado(forma([[-30, -22], [0, -30], [30, -18], [30, 18], [4, 30], [-26, 20]]), c, e, o); pinta(oval(0, -14, 24, 15), c); }
    else if (tipo === 'aponta') { dedo([[-6, -18], [-8, -78]], 23); chapado(forma([[-32, -24], [0, -32], [32, -20], [34, 16], [8, 32], [-28, 22]]), c, e, o); for (let i = 0; i < 2; i++) traco(forma([[4 + i * 15, -24], [6 + i * 15, -4]], false), 5, tinta); }
    else { chapado(forma([[-32, -26], [0, -34], [30, -24], [34, 14], [8, 32], [-28, 22]]), c, e, o); for (let i = 0; i < 3; i++) traco(forma([[-18 + i * 17, -28], [-16 + i * 17, -8]], false), 5, tinta); } }); }
  function sapato(R) { em(0, 31.5, 0, 0.9, 0.9, () => { chapado(forma([[-36, -8], [-30, -44], [8, -46], [44, -30], [92, -22], [104, 0], [60, 8], [-34, 8]], true, 0.8), ...R.sapato, { linha: 8, tinta: R.tinta, dx: -6, dy: -9 }); chapado(caixa(-40, 0, 146, 15, 7), '#fff1d6', '#c7a6a6', { linha: 6, tinta: R.tinta, dx: 0, dy: -4 }); for (let i = 0; i < 2; i++) traco(forma([[10 + i * 18, -40 + i * 7], [22 + i * 18, -24 + i * 6]], false), 5, '#fff1d6'); }); }
  const sombreia = ([a, b]) => { const m = (h) => { if (h[0] !== '#') return h; const n = parseInt(h.slice(1), 16), z = (v, k) => Math.round(v * k); return `rgb(${z(n >> 16, 0.78)},${z((n >> 8) & 255, 0.74)},${z(n & 255, 0.82)})`; }; return [m(cor(a)), m(cor(b))]; };
  const ROUPA = { tinta: '#24133a', pele: ['#d98a57', '#b05f43'], camisa: ['#ffc22e', '#d9862a'], calca: ['#3f5fb0', '#2a3d80'], sapato: ['#c4552e', '#7d2b3a'], barriga: 1, frente: null, punho: null, cabeca: null };
  /** Desenha o corpo na pose. `roupa.cabeca(p)` desenha a cabeça com (0, 0) no queixo e y para cima negativo, uns 400 px de altura. `roupa.frente(v)` desenha estampa por dentro da camisa. `roupa.punho()` põe relógio ou pulseira. */
  function desenha(o, roupa = {}) {
    const p = { ...PARADO, ...o }, R = { ...ROUPA, ...roupa }, TI = cor(R.tinta), v = p.vista; if (!p.peP) Object.assign(p, plantado(p.x));
    const V = p.vira ? -1 : 1, local = (f) => ({ ...f, x: ((f.x - p.x) * V) / p.s }), fP = local(p.peP), fL = local(p.peL), qP = -30 * (1 - v) - 3, qL = 30 * (1 - v) + 3; let H = p.quadril;
    for (const [f, q] of [[fP, qP], [fL, qL]]) if (f.chao) { const dx = f.x - q; H = Math.min(H, M.torno - f.y + Math.sqrt(Math.max(0, PERNA * PERNA - dx * dx))); } // o quadril desce; o pé nunca sai do chão
    p.quadril = H; const larg = 1 / Math.sqrt(p.estica), kS = entre01(1 - p.pulo / 260, 0.45, 1); if (p.sombra) plano(1, () => { g.fillStyle = `rgba(36,19,58,${p.sombra * kS})`; g.fill(oval(p.x, p.y + 6, 150 * kS * p.s, 20 * kS * p.s)); });
    plano(1, () => em(p.x, p.y - p.pulo, 0, V * p.s, p.s, () => {
      const perna = (f, q, longe) => { const C = longe ? sombreia(R.calca) : R.calca, a = [q, -H], b = [f.x, f.y - M.torno], d = entre01(Math.hypot(b[0] - a[0], b[1] - a[1]), 30, PERNA), an = Math.atan2(b[0] - a[0], b[1] - a[1]), jo = ponta(a, an + angulo(M.coxa, d, M.canela), M.coxa), fim = ponta(a, an, d); em(fim[0], fim[1], f.r, 1, 1, () => { chapado(caixa(-15, -14, 30, 40, 8), '#fff4e2', '#b9a0b4', { linha: 7, tinta: TI }); sapato(R); }); dobrado(a, jo, [mistura(jo[0], fim[0], 0.86), mistura(jo[1], fim[1], 0.86)], 54, C, TI); };
      const T = p.inclina, oP = ombro(p, 'P'), oL = ombro(p, 'L');
      const braco = (om, [a, d], tipo, longe) => { const c = ponta(om, a, M.braco), m = ponta(c, a + d, M.ante), cl = longe ? sombreia(R.pele) : R.pele, cm = longe ? sombreia(R.camisa) : R.camisa; if (!longe && p.leva && !p.atras) p.leva(m[0], m[1]); dobrado(om, c, m, 34, cl, TI); const q = new Path2D(); q.moveTo(...om); q.lineTo(...ponta(om, a, 40)); traco(q, 73, TI); traco(q, 56, cm[1]); g.save(); g.translate(-5, -4); traco(q, 42, cm[0]); g.restore(); if (!longe && R.punho) { const w = ponta(c, a + d, M.ante * 0.42); em(w[0], w[1], -(a + d), 1, 1, R.punho); } mao(m[0], m[1], Math.PI - (a + d), tipo, longe ? -1 : 1, cl, TI); };
      if (p.leva && p.atras) { const [a, d] = p.braP, m = ponta(ponta(oP, a, M.braco), a + d, M.ante); p.leva(m[0], m[1]); }
      braco(oL, p.braL, p.maoL, true); perna(fL, qL, true); perna(fP, qP, false);
      em(0, -H, T, larg, p.estica, () => {
        const m = (a, b) => mistura(a, b, v), r = Math.sin(t * 3) * 2.5, B = R.barriga, K = M.tronco; chapado(forma([[-m(74, 56), -26], [m(74, 58), -26], [m(76, 58), 18], [m(52, 42), 46], [-m(52, 42), 46], [-m(76, 58), 18]], true, 0.7), ...R.calca, { linha: 8, tinta: TI });
        chapado(forma([[-m(48, 36), -K], [m(48, 36), -K], [m(78, 56), -K + 34], [m(80, 70) * B + r, -70], [m(82, 72) * B + r, -26], [m(74, 58), -2], [0, 6], [-m(74, 56), -2], [-m(82, 56) * mistura(1, B, 0.5) - r, -26], [-m(78, 54), -70], [-m(78, 56), -K + 34]], true, 0.75), ...R.camisa, { linha: 9, tinta: TI, dx: -20, dy: -8, dentro: R.frente ? () => R.frente(v) : undefined });
        const nx = m(4, 14) + p.pescoco; chapado(caixa(nx - 24, -K - 42, 48, 58, 14), ...R.pele, { linha: 8, tinta: TI }); if (R.cabeca) em(nx, -K - 38, -T * 0.75 + p.cabeca, 1.14 / larg, 1.14 / p.estica, () => R.cabeca(p));
      });
      braco(oP, p.braP, p.maoP, false);
    }));
  }
  return { desenha, passeio, vai: vai_, pose, plantado, alcanca, trilho, pe, mao, PARADO };
})();
