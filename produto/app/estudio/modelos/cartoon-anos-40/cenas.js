// "Virei rei": um homem esnobe morde um hambúrguer e vira rei. 7 s, quatro cenas no mesmo salão, um plano só.
// As imagens são poses do ChatGPT. O código dobra partes delas, troca no quadro certo e soma câmera, luz, fumaça e brilho.
const { exp, sin, cos, abs, min, max, PI } = Math;
const S = 0.7, X0 = 600, CHAO = 1548;                          // escala do personagem e onde ele pisa
const liga = (a, b, x = t) => curva.suave(passo(x, a, b));     // 0 a 1, macio
const mola = (x, w = 22, f = 7) => (x >= 0 ? exp(-f * x) * cos(w * x) : 0); // batida que assenta
const bate = (t0, w, f) => mola(t - t0, w, f);
const dorme = () => sin(t * 2 * PI * 0.55);                    // respiração

// ---------- membros separados: o braço gira sem arrastar a cabeça ----------
const BRACO = [[0, 0], [300, 0], [300, 190], [330, 225], [343, 262], [343, 345], [320, 400], [312, 480], [300, 560], [285, 610], [0, 610]];
const ALTO_E = [[0, 0], [240, 0], [240, 230], [255, 300], [330, 480], [330, 540], [0, 540]], ALTO_D = [[1024, 0], [760, 0], [720, 330], [610, 500], [640, 540], [1024, 540]];
const TROFEU = [[0, 0], [238, 0], [238, 190], [215, 260], [330, 400], [330, 530], [0, 530]];

// ---------- mundo ----------
function palco() {                                             // câmera do vídeo inteiro: aproxima devagar e quica nas batidas
  let z = 1 + 0.05 * liga(0, 2.4); if (t >= 2.5) z = 1.07 + 0.03 * liga(2.5, 3.7); if (t >= 3.72) z = 1 + 0.05 * bate(3.72, 18, 8); if (t >= 4.5) z = 1 + 0.05 * liga(4.5, 7);
  let s = 0; if (t >= 3.72 && t < 4.1) s = 9 * exp(-9 * (t - 3.72)); if (t >= 4.5 && t < 5.1) s = 16 * exp(-7 * (t - 4.5));
  camera(540, 1100, z); K.tx += s * sin(t * 69); K.ty += 140 + s * cos(t * 87);   // o ponto (540, 1100) fica parado na tela
  cenario('salao', { k: 0.55, folga: 1 }); veu(0.02 + 0.02 * sin(t * 17.3), '#000000');
  plano(0.8, (c) => { for (let i = 0; i < 26; i++) { const x = 540 + sin(i * 12.9 + t * 0.3) * (90 + 170 * sorte(i)), y = 500 + ((i * 173 + t * 22 * (1 + (i % 3))) % 1000); c.fillStyle = `rgba(255,222,160,${0.28 + 0.24 * sin(t * 2 + i)})`; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, 7); c.fill(); } });
}
const heroi = (n, pe, juntas, o = {}) => dobra(n, X0 + (o.dx ?? 0), CHAO + (o.dy ?? 0), S, juntas, { apoio: pe, estica: o.sq ?? 1, giro: o.giro ?? 0 });
function cozinheiro() {                                        // na frente, de costas: assiste e, no fim, faz sinal
  const k = 1.8, x = 130 - 12 * liga(0, 2.4), y = 1950, no = sin(t * 2 * PI * 1.9);
  if (t < 6.08) { const olha = -7 * liga(3.72, 3.8) * (1 - liga(4.3, 4.5)) - 9 * liga(4.5, 4.56) * (1 - liga(4.95, 5.3)); dobra('cozinheiro-olha', x, y, 0.6, [{ acima: [430, 520], pivo: [520, 480], giro: olha * 0.8 + no + 3 * liga(2.5, 2.6) * (1 - liga(3.6, 3.72)) }, { direita: [560, 700], acima: [700, 900], pivo: [830, 830], giro: 2.5 * sin(t * 5) }], { k, apoio: [500, 1536], giro: olha * 0.45 }); }
  else { const q = bate(6.08, 24, 7); dobra('cozinheiro-sinal', x, y, 0.6, [{ direita: [650, 740], acima: [640, 840], pivo: [860, 800], giro: -14 * q + 2.5 * sin(t * 6) }, { acima: [420, 520], esquerda: [640, 690], pivo: [480, 480], giro: 7 * q + 1.5 * sin(t * 6) }], { k, apoio: [500, 1536], estica: 1 - 0.07 * q, largo: 1 + 0.05 * q }); }
}
function fumaca(t0) {                                          // nuvens pintadas que abrem do centro e cobrem a troca de personagem
  const u = t - t0; if (u < 0 || u > 0.95) return; const L = [];
  for (let j = 0; j < 26; j++) { const h = (n) => sorte(j * 7 + n), a = j * 2.399 + (h(1) - 0.5) * 0.6, d = 0.25 + 0.75 * h(2), e = 1 - (1 - min(1, u / 0.5)) ** 3, r = (60 + 430 * e) * d, vida = 0.42 + 0.42 * d; let s = (0.85 + 0.5 * h(3)) * (0.45 + 0.5 * e) * min(1, u / 0.07) * (1 - liga(vida * 0.45, vida, u)); if (u < 0.16) s *= 1.25; if (s > 0.03) L.push([d, X0 + cos(a) * r * 0.92, 960 + sin(a) * r * 1.22 - 20 * e, s, j, a]); }
  L.sort((a, b) => b[0] - a[0]).forEach(([, x, y, s, j, a]) => figura('fumaca-' + ((j % 4) + 1), x, y, s, { giro: (a * 180) / PI / 4 + u * 60 * (j % 2 ? 1 : -1) }));
}
const estrela = (x, y, r, c = '#ffeeaa') => { if (r < 2) return; plano(1, () => pinta(poligono(Array.from({ length: 8 }, (_, k) => { const q = k % 2 ? r * 0.2 : r, a = (k * PI) / 4; return [x + cos(a) * q * (k % 4 ? 1 : 0.7), y + sin(a) * q]; })), c)); };
function riscos(x, y, u, dura, n, r0, r1, w) {                 // linhas de susto: nascem longe do corpo e fogem
  if (u < 0 || u > dura) return; const v = u / dura; plano(1, () => { for (let k = 0; k < n; k++) { const a = (2 * PI * (k + 0.2 * (k % 2))) / n, l = r1 * (0.8 + 0.35 * sorte(k)), p = r0 + (l - r0) * (1 - (1 - v) ** 2), q = r0 + (l - r0) * max(0, 1 - (1 - max(0, v - 0.25) / 0.75) ** 2), d = [cos(a), sin(a)], m = w * (1 - v); pinta(poligono([[x + d[0] * q, y + d[1] * q], [x + d[0] * p + d[1] * m, y + d[1] * p - d[0] * m], [x + d[0] * (p + w), y + d[1] * (p + w)], [x + d[0] * p - d[1] * m, y + d[1] * p + d[0] * m]]), '#fff0be'); } });
}

cena('desdem', () => {
  palco(); sombraChao(X0 - 4, CHAO - 2, 400, 70, 0.62); const v = boca(), aberta = v > 0, recuo = liga(2.32, 2.42);
  // a cabeça comenta cada frase; o braço afasta o hambúrguer com nojo
  const cab = 4 * liga(0, 0.12) - 9 * liga(1.02, 1.18) + 7 * liga(1.7, 1.8) - 2.5 * bate(1.72, 24, 9) + 2.2 * v + 8 * recuo;
  const braco = -5 * liga(0.15, 0.35) * (1 - liga(1, 1.2)) - 13 * liga(1.08, 1.22) + 3 * bate(1.2, 22, 7) + 1.2 * sin(t * 9);
  const corpo = 1.6 * liga(0, 0.15) * (1 - liga(0.98, 1.1)) - 3.2 * liga(1.02, 1.14) * (1 - liga(1.66, 1.76)) + 3 * liga(1.66, 1.76) * (1 - liga(2.3, 2.42)) - 3.5 * recuo;
  const sq = (1 + 0.05 * bate(0, 24, 9)) * (1 - 0.07 * recuo) * (1 - 0.05 * bate(1.7, 24, 8) - 0.035 * bate(1.08, 24, 9));
  const [mao, resto] = recorte(aberta ? 'heroi-fala' : 'heroi-desdem', BRACO), o = { sq, giro: corpo };
  heroi(resto, [560, 1500], [{ acima: [330, 460], pivo: [560, 410], giro: cab }, { em: [560, 720], raio: [170, 150], incha: 0.018 * dorme() }, { acima: [20, 60], dx: 14 * sin(t * 13) * (0.3 + v) }, aberta && { em: [600, 300], raio: [110, 75], dy: -15 * (1 - min(1, v / 0.75)) }], o);
  heroi(mao, [560, 1500], [{ acima: [400, 590], pivo: [256, 690], giro: braco }], o); cozinheiro();
  texto('d1', { y: 385, tam: 92 }); texto('d2', { y: 300, tam: 100 }); texto('d3', { y: 418, tam: 122, cor: 'destaque' }); grao(0.1);
});

cena('morde', () => {
  palco(); const u = t - 2.5, w = t - 3.24;
  if (w < 0) { sombraChao(X0 - 4, CHAO - 2, 410, 70, 0.62); const m = t > 2.72 ? sin((t - 2.72) * 2 * PI * 4.2) : 0; // mastiga: bochechas alternadas e queixo
    heroi('heroi-morde', [520, 1500], [{ acima: [480, 640], pivo: [500, 560], giro: -5 * mola(u) + 1.6 * m }, { em: [430, 255], raio: [95, 85], incha: 0.13 * max(0, m) }, { em: [665, 240], raio: [60, 80], incha: 0.13 * max(0, -m) }, { em: [610, 430], raio: [90, 70], dy: 9 * m }], { sq: 1 - 0.1 * mola(u, 26, 9) + 0.012 * m });
    plano(1, (c) => { for (let k = 0; k < 9; k++) { const q = u - 0.03 - 0.02 * (k % 3); if (q <= 0 || q > 0.6) continue; c.fillStyle = '#d79646'; c.beginPath(); c.arc(X0 + 75 + (k - 4) * 138 * q, 668 - 260 * q + (k % 3) * 20 + 1500 * q * q, 4 + (k % 3), 0, 7); c.fill(); } });
  } else { const p = w / 0.48; sombraChao(X0 - 4, CHAO - 2, 500, 80, 0.7); // segura: encolhe, incha, treme e fica vermelho
    heroi('heroi-segura', [500, 1500], [{ em: [560, 960], raio: [210, 150], incha: 0.05 * p + 0.02 * sin(t * 50) * p }, { acima: [800, 870], dx: 18 * sin(t * 60) * p }], { sq: 1 + 0.12 * mola(w, 24, 8) - 0.08 * p, dx: (1.5 + 6 * p) * (sin(t * 94) > 0 ? 1 : -1) * 0.7 });
    if (p > 0.1) plano(1, (c) => { c.globalCompositeOperation = 'soft-light'; const q = c.createRadialGradient(X0 + 42, 1184, 10, X0 + 42, 1184, 110); q.addColorStop(0, `rgba(255,30,10,${p})`); q.addColorStop(1, 'rgba(255,30,10,0)'); c.fillStyle = q; c.fillRect(X0 - 130, 1020, 340, 330); });
  }
  cozinheiro(); grao(0.1);
});

cena('salto', () => {
  palco(); const u = lt, sobe = 150 * max(0, sin(min(1, u / 1.05) * PI)) ** 0.6; sombraChao(X0, CHAO - 2, 270, 46, 0.4); riscos(X0 - 30, 648 - sobe, u - 0.03, 0.42, 16, 330, 700, 13);
  if (u < 0.034) heroi('heroi-salto', [470, 1480], [], { sq: 0.72, dy: 10 }); // um quadro amassado, um esticado, e a pose
  else if (u < 0.067) heroi('heroi-salto', [470, 1480], [], { sq: 1.3, dy: -sobe });
  else { const w = exp(-2.5 * u), k = sin(u * 46), sq = 1 + 0.1 * mola(u - 0.067, 30, 7) + 0.07 * mola(u - 0.45, 30, 7), o = { sq, dx: 4 * w * k, dy: -sobe };
    const [be, r1] = recorte('heroi-salto', ALTO_E), [bd, resto] = recorte(r1, ALTO_D);
    heroi(resto, [470, 1480], [{ em: [420, 115], raio: [95, 80], incha: 0.2 + 0.12 * k * w }, { acima: [400, 540], pivo: [500, 520], giro: 3 * k * w }, { em: [590, 320], raio: [70, 60], dx: 7 * k, dy: 12 * sin(u * 46 + 1) }, { abaixo: [960, 1150], direita: [640, 720], pivo: [700, 960], giro: 7 * sin(u * 20) }, { abaixo: [960, 1150], esquerda: [560, 640], pivo: [560, 960], giro: -6 * sin(u * 20 + 1) }], o);
    heroi(be, [470, 1480], [{ acima: [330, 520], pivo: [330, 470], giro: 4 * k * w - 3 }], o); heroi(bd, [470, 1480], [{ acima: [330, 520], pivo: [640, 500], giro: -5 * k * w + 3 }], o); }
  fumaca(4.47); cozinheiro(); grao(0.1);
});

cena('rei', () => {
  palco(); const u = lt, v = boca(), aberta = v > 0 || u < 0.21, b = mola(u - 0.12, 19, 3.2); sombraChao(X0, CHAO - 2, 580, 96, 0.72);
  const sq = (u > 0.1 ? 1 - 0.15 * mola(u - 0.1, 21, 5.5) : 1.1) - 0.05 * bate(5.47, 22, 6), dy = -120 * max(0, 1 - u / 0.1) ** 2, o = { sq, dy };
  const [mao, resto] = recorte(aberta ? 'rei-fala' : 'rei-sorri', TROFEU); // a barriga chega depois do corpo e balança
  heroi(resto, [490, 1505], [{ em: [600, 850], raio: [230, 200], incha: 0.05 * b + 0.012 * dorme() }, { em: [600, 880], raio: [230, 190], dy: 34 * b + (t > 6.05 ? 10 * sin(t * 4 * PI) : 0) }, { acima: [170, 215], dy: -26 * abs(mola(u - 0.14, 16, 4)) }, { acima: [330, 430], pivo: [430, 430], giro: 4 * v - 3 * mola(u - 0.1, 18, 6) }, aberta && u > 0.21 && { em: [590, 370], raio: [100, 85], dy: -17 * (1 - min(1, v / 0.75)) }], o);
  heroi(mao, [490, 1505], [{ acima: [330, 520], pivo: [150, 470], giro: -9 * mola(u - 0.1, 17, 5) + 5 * sin(t * 2 * PI * 1.25) * liga(0.3, 0.6, u) + 4 * v }], o);
  if (u > 0.35) for (let k = 0; k < 5; k++) { const q = (u * 1.4 + k * 0.2) % 1, a = k * 2.1 + Math.floor(u * 1.4 + k * 0.2); estrela(X0 - 245 + cos(a) * 95, 615 + sin(a) * 75, 26 * sin(q * PI)); }
  fumaca(4.47); const f = t - 4.56; riscos(X0, 1060, f, 0.5, 20, 300, 900, 11);
  for (let k = 0; k < 22; k++) { const a = k * 2.399, d = (260 + 240 * sorte(k)) * (1 - exp(-5 * max(0, f))), l = 0.75 + 0.3 * (k % 3); if (f > 0 && f < l) estrela(X0 + cos(a) * d * 1.05, 1060 + sin(a) * d * 1.2 + 160 * f * f, (16 + (k % 4) * 8) * sin((f / l) * PI) ** 0.7); }
  cozinheiro(); if (t > 6.18) plano(1.8, (c) => { c.fillStyle = '#fff5d2'; }), estrela(485, 1250, 34 * max(0, sin(min(1, (t - 6.18) / 0.55) * PI)));
  texto('r1', { y: 350, tam: 120, cor: 'destaque' }); grao(0.1);
});
