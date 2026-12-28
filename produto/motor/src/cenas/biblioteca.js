// Palco: tudo que uma cena programada pode usar. Roda isolado, em segundo plano, sem página e sem rede.
// Regra única: o quadro é função do tempo. O mesmo instante dá sempre a mesma imagem. Nada de Math.random nem de estado guardado entre quadros.
/** Tamanho do quadro, trocado em palco.ts pelo formato do vídeo. CX e CY são o centro. */
const LARG = 1080, ALT = 1920, CX = LARG / 2, CY = ALT / 2, TAU = Math.PI * 2;
let g = null, t = 0, lt = 0, DUR = 0, CENA = null, VIDEO = null, VOZES = {};
const IMGS = {}, CENAS = {}, AVISOS = new Set();
/** Registra o desenho de uma cena. `id` é o mesmo de video.json. */
function cena(id, desenha) { CENAS[id] = desenha; }

// ---------- tempo e curvas ----------
const entre01 = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mistura = (a, b, k) => a + (b - a) * k;
/** Vai de 0 a 1 entre os instantes a e b. */
const passo = (x, a, b) => entre01((x - a) / (b - a || 1e-6));
const curva = {
  reta: (x) => x, chega: (x) => 1 - (1 - x) ** 3, chegaForte: (x) => 1 - (1 - x) ** 5, parte: (x) => x ** 3,
  suave: (x) => x * x * (3 - 2 * x), vaivem: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  passa: (x, s = 1.7) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2, segura: (x) => (x < 1 ? 0 : 1),
  elastica: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * Math.sin(((x * 9 - 0.75) * TAU) / 3) + 1),
};
/** Valor que anda de `de` a `para` entre os instantes a e b. */
const vai = (x, a, b, de, para, c = curva.vaivem) => mistura(de, para, c(passo(x, a, b)));
/** Vários valores no tempo: chaves(lt, [0, 10], [0.5, 40, 'passa'], [1, 40]). A curva é a de chegada. */
function chaves(x, ...k) { if (x <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (x < k[i][0]) return mistura(k[i - 1][1], k[i][1], (curva[k[i][2]] || curva.vaivem)((x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; }
/** Balanço que some: 1 no começo, passa do ponto e para. x = tempo desde a batida. */
const assenta = (x, vezes = 3.2, freio = 7) => (x < 0 ? 0 : Math.exp(-freio * x) * Math.cos(vezes * TAU * x));
/** Sorteio fixo, de 0 a 1. */
const sorte = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Tremor nervoso, de -1 a 1. */
const tremor = (x, s = 0) => Math.sin(x * 31.7 + s * 9) * 0.5 + Math.sin(x * 53.3 + s * 4) * 0.3 + Math.sin(x * 87.1 + s) * 0.2;
/** Ruído macio, de -1 a 1. */
const ruido = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mistura(sorte(i + s * 57), sorte(i + 1 + s * 57), u) * 2 - 1; };
/** Anima em poucos desenhos por segundo, como no quadro a quadro. */
const cadencia = (x, porSegundo = 12) => Math.floor(x * porSegundo + 0.001) / porSegundo;

// ---------- cores, imagens e desfoque ----------
const cor = (n) => VIDEO.cores[n] || (String(n)[0] === '#' || String(n).startsWith('rgb') ? n : VIDEO.cores.tinta);
function rgba(c, a) { const h = cor(c); if (h[0] !== '#') return h; const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const tela = (w, h) => new OffscreenCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
let vazia = null;
/** Imagem da pasta do vídeo, pelo nome do arquivo sem extensão. */
const COLADAS = {};
function img(n) { if (IMGS[n]) return IMGS[n]; if (COLADAS[n]) return guardada('r:' + n, COLADAS[n]); AVISOS.add('Falta a imagem ' + n); if (!vazia) { vazia = tela(1000, 1000); const c = vazia.getContext('2d'); c.fillStyle = 'rgba(255,0,160,.35)'; c.fillRect(0, 0, 1000, 1000); } return vazia; }
const guardadas = new Map();
function guardada(k, f) { let v = guardadas.get(k); if (v) { guardadas.delete(k); guardadas.set(k, v); return v; } v = f(); guardadas.set(k, v); if (guardadas.size > 60) guardadas.delete(guardadas.keys().next().value); return v; }
/** Desenho que não muda, feito uma vez só: camada('fundo', 1080, 1920, (c) => {...}) devolve uma imagem. Lá dentro, chapado, traco e pinta desenham nela. */
const camada = (nome, w, h, f) => guardada('c:' + nome, () => { const k = tela(w, h), antes = g; g = k.getContext('2d'); try { f(g); } finally { g = antes; } return k; });
/** Versão desfocada, calculada uma vez. Devolve { c, m, w, h }: a tela, a margem e o tamanho com margem. */
function desfocada(n, r, filtro = '') { r = Math.round(r * 2) / 2; const i = img(n), esc = r > 12 ? 0.3 : r > 5 ? 0.5 : 1; return guardada(`d:${n}|${r}|${filtro}`, () => { const m = r * 2.5, w = i.width + 2 * m, h = i.height + 2 * m, k = tela(w * esc, h * esc), c = k.getContext('2d'); c.filter = `${r ? `blur(${r * esc}px)` : ''} ${filtro}`.trim() || 'none'; c.drawImage(i, m * esc, m * esc, i.width * esc, i.height * esc); return { c: k, m, w, h }; }); }

// ---------- câmera ----------
let K = { x: CX, y: CY, z: 1, r: 0, tx: 0, ty: 0 };
/** Olha para (x, y) do mundo com aproximação z e giro em graus. Chamar no começo da cena. */
function camera(x = CX, y = CY, z = 1, giro = 0) { K = { x, y, z, r: giro, tx: 0, ty: 0 }; }
/** Soco na câmera no instante t0. */
function sacode(t0, forca = 22, dura = 0.6) { const x = lt - t0; if (x < 0 || x > dura) return; const e = forca * Math.exp(-7 * x); K.tx += e * Math.sin(x * 71); K.ty += e * Math.cos(x * 59); K.r += e * 0.03 * Math.sin(x * 47); }
/** Tremor contínuo de mão ou de barulho. */
function treme(forca = 6, veloz = 1.5) { K.tx += forca * tremor(lt * veloz, 1); K.ty += forca * tremor(lt * veloz * 0.95, 2); K.r += forca * 0.08 * tremor(lt * veloz, 7); }
/** Desenha em uma distância: k < 1 é fundo, 1 é o assunto, > 1 é primeiro plano. É isso que dá profundidade quando a câmera anda. */
function plano(k, f) { const z = 1 + (K.z - 1) * k; g.save(); g.translate(CX + K.tx * k, CY + K.ty * k); g.rotate((K.r * Math.PI) / 180); g.scale(z, z); g.translate(-(CX + (K.x - CX) * k), -(CY + (K.y - CY) * k)); f(g); g.restore(); }
/** Onde um ponto do mundo aparece na tela. Para texto e luz presos a um objeto. */
function naTela(x, y, k = 1) { const z = 1 + (K.z - 1) * k, a = (K.r * Math.PI) / 180, dx = (x - (CX + (K.x - CX) * k)) * z, dy = (y - (CY + (K.y - CY) * k)) * z; return [CX + K.tx * k + dx * Math.cos(a) - dy * Math.sin(a), CY + K.ty * k + dx * Math.sin(a) + dy * Math.cos(a)]; }

// ---------- imagem no mundo ----------
/** Imagem centrada em (x, y). `apoio: 'base'` põe o pé em y. */
function figura(n, x, y, escala = 1, { k = 1, giro = 0, desfoque = 0, opaco = 1, vira = false, apoio = 'centro', filtro = '', sombra = 0, larg = 1 } = {}) {
  plano(k, (c) => { const i = img(n), q = desfoque || filtro ? desfocada(n, desfoque, filtro) : { c: i, m: 0, w: i.width, h: i.height }; c.save(); c.translate(x, y); c.rotate((giro * Math.PI) / 180); c.scale((vira ? -1 : 1) * escala * larg, escala); c.globalAlpha *= opaco; if (sombra) { c.shadowColor = `rgba(8,10,16,${sombra})`; c.shadowBlur = 40 * escala; c.shadowOffsetY = 26 * escala; } c.drawImage(q.c, -q.w / 2, apoio === 'base' ? -i.height - q.m : -q.h / 2, q.w, q.h); c.restore(); });
}
/** Cenário que cobre a tela. `folga` evita borda aparecendo quando a câmera anda. */
function cenario(n, { k = 0.82, desfoque = 0, folga = 1.05, x = CX, y = CY, filtro = '' } = {}) { const i = img(n), e = Math.max(LARG / i.width, ALT / i.height) * folga; figura(n, x, y, e, { k, desfoque, filtro }); }
/** Sombra oval no chão: sem ela o objeto flutua. */
function sombraChao(x, y, w, h, a = 0.5, k = 1) { plano(k, (c) => { c.translate(x, y); c.scale(1, h / w); const s = c.createRadialGradient(0, 0, 0, 0, 0, w / 2); s.addColorStop(0, `rgba(20,10,6,${a})`); s.addColorStop(0.6, `rgba(20,10,6,${a * 0.55})`); s.addColorStop(1, 'rgba(20,10,6,0)'); c.fillStyle = s; c.beginPath(); c.arc(0, 0, w / 2, 0, 7); c.fill(); }); }
/** Imagem em fatias, com o pé preso. `base` é a linha, na imagem, que não se move. */
function fatias(c, im, x, y, s, { base, estica = 1, largo = 1, inclina = 0, respira = 0, peito = 0.45, onda = 0, vira = false } = {}) {
  const w = im.width, h = im.height, F = 6; c.save(); c.translate(x, y); if (vira) c.scale(-1, 1);
  const alto = (yy) => entre01((base - yy) / base), pos = (yy) => yy - (yy < base ? (base - yy) * (estica - 1) : 0) - respira * 7 * curva.suave(entre01(alto(yy) * 1.6));
  for (let yy = 0; yy < h; yy += F) { const hh = Math.min(F + 1, h - yy), u = alto(yy), a = pos(yy), b = pos(yy + F), lw = w * largo * (1 + (1 - estica) * 0.55 * Math.sin(Math.min(1, u * 1.3) * Math.PI) * (yy < base ? 1 : 0) + respira * 0.012 * Math.exp(-(((yy / h - peito) / 0.12) ** 2))), dx = inclina * u * u + onda * Math.sin(yy * 0.02 + t * 24) * u; c.drawImage(im, 0, yy, w, hh, (dx - lw / 2) * s, a * s, lw * s, (b - a) * s + 1.1); }
  c.restore();
}
/** Figura viva, com o pé em (x, pe): estica, inclina, respira e treme sem deformar o chão. `base`: linha do pé na imagem. */
function boneco(n, x, pe, escala = 1, { k = 1, base, estica = 1, inclina = 0, vira = false, onda = 0, desfoque = 0, respira = 0, giro = 0, sombra = 0.5, luz = '', peito = 0.45 } = {}) {
  const i = img(n), b = base ?? i.height * 0.97; if (sombra) sombraChao(x, pe, i.width * 0.6 * escala, i.width * 0.1 * escala, sombra, k);
  plano(k, (c) => { if (giro) { c.translate(x, pe); c.rotate((giro * Math.PI) / 180); c.translate(-x, -pe); } if (desfoque || luz) { const q = desfocada(n, desfoque, luz), e = q.w / q.c.width; fatias(c, q.c, x, pe - (b + q.m) * escala, escala * e, { base: (b + q.m) / e, estica, inclina: inclina / e, onda: onda / e, vira, respira, peito }); } else fatias(c, i, x, pe - b * escala, escala, { base: b, estica, inclina, onda, vira, respira, peito }); });
}
/** Personagem por poses, uma imagem para cada emoção: poses = [[instante, imagem, força], ...]. Encolhe antes da troca, passa do ponto depois.
 *  `fixa`: imagem que não muda, como poltrona ou mesa, alinhada às poses. `base`: linha de apoio. `bases`: linha própria de alguma pose. */
function personagem(poses, x, y, { escala = 1, k = 1, base, bases = {}, fixa = '', respira = 1, ritmo = 2.2, nervoso = 0, pulo = 0, luz = '', vira = false, sombra = 0.55, chao } = {}) {
  let i = 0; poses.forEach((p, j) => { if (lt >= p[0]) i = j; }); const [t0, nome, f = 1] = poses[i], px = poses[i + 1], u = lt - t0, falta = px ? px[0] - lt : 9, fp = px ? px[2] ?? 1 : 0; let sy = 1 + (i || f > 1 ? 0.085 * f * assenta(u) : 0); if (falta < 0.1 && fp > 0.3) sy -= 0.075 * fp * curva.suave(1 - falta / 0.1); sy += nervoso * 0.02 * tremor(lt, 3);
  const inclina = (i ? 9 * f * assenta(u, 2.4, 6) * (i % 2 ? 1 : -1) : 0) + Math.sin(lt * ritmo * 0.5) * 3 + nervoso * 9 * tremor(lt, 1), im = luz ? desfocada(nome, 0, luz).c : img(nome), b = bases[nome] ?? base ?? im.height * 0.97, pe = chao ?? y + (fixa ? img(fixa).height * 0.96 : b) * escala;
  if (sombra) sombraChao(x, pe, im.width * 0.88 * escala, im.width * 0.12 * escala, sombra, k);
  plano(k, (c) => { if (fixa) { const q = img(fixa), a = 1 + 0.018 * (i ? f : 0) * assenta(u, 3, 8); c.save(); c.translate(x, pe); c.scale(1 / a, a); if (luz) c.filter = luz; c.drawImage(q, (-q.width / 2) * escala, y - pe, q.width * escala, q.height * escala); c.restore(); } fatias(c, im, x, y - pulo, escala, { base: b, estica: sy, inclina, respira: respira * (0.5 + 0.5 * Math.sin(lt * ritmo)), peito: 0.47, vira }); });
  return nome;
}
/** Separa um membro do resto da imagem, para ele girar sem arrastar cabeça e roupa. `poligono` em pixels da imagem. Devolve dois nomes: [membro, resto]. */
function recorte(n, poligono) {
  const id = `${n}/${poligono.join(';')}`, faz = (dentro) => () => { const i = img(n), k = tela(i.width, i.height), c = k.getContext('2d'), q = new Path2D(); poligono.forEach((p, j) => (j ? q.lineTo(...p) : q.moveTo(...p))); q.closePath(); c.fillStyle = c.strokeStyle = '#000'; c.fill(q); if (dentro) { c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(q); } c.globalCompositeOperation = dentro ? 'source-in' : 'source-out'; c.drawImage(i, 0, 0); return k; };
  COLADAS[id + '+'] ??= faz(true); COLADAS[id + '-'] ??= faz(false); return [id + '+', id + '-'];
}
const cheias = (n, col, lin) => guardada(`o:${n}|${col}|${lin}`, () => { const k = tela(col * 8, lin * 8), c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(img(n), 0, 0, col * 8, lin * 8); const d = c.getImageData(0, 0, col * 8, lin * 8).data, r = new Uint8Array(col * lin); for (let y = 0; y < lin * 8; y++) for (let x = 0; x < col * 8; x++) if (d[(y * col * 8 + x) * 4 + 3]) r[(y >> 3) * col + (x >> 3)] = 1; return r; });
/** Quanto de uma dobra vale em um ponto da imagem, de 0 a 1. */
function pesoDaDobra(q, px, py) {
  let p = q.forca ?? 1; const sobe = ([a, b], v) => curva.suave(entre01((v - a) / (b - a)));
  if (q.raio) { const [rx, ry] = Array.isArray(q.raio) ? q.raio : [q.raio, q.raio]; p *= curva.suave(entre01(1.35 - Math.hypot((px - q.em[0]) / rx, (py - q.em[1]) / ry))); }
  if (q.acima) p *= 1 - sobe(q.acima, py); if (q.abaixo) p *= sobe(q.abaixo, py); if (q.esquerda) p *= 1 - sobe(q.esquerda, px); if (q.direita) p *= sobe(q.direita, px); return p;
}
/** Dobra partes de uma imagem sem mexer no resto: cabeça que vira, braço que acena, barriga que incha, queixo que desce.
 *  juntas = [{ onde vale, o que faz }], em pixels da imagem. Onde: `em` com `raio` (número ou [rx, ry]); ou `acima`, `abaixo`, `esquerda`, `direita` = [a, b], a faixa em que o efeito some. Faz: `giro` em volta de `pivo`, `dx`, `dy`, `incha`.
 *  `apoio`: o pixel da imagem que cai em (x, y), como o pé. `estica` e `giro` valem para a figura inteira, a partir do apoio. */
function dobra(n, x, y, escala = 1, juntas = [], { k = 1, col = 20, lin = 28, vira = false, apoio, estica = 1, largo = 1 / Math.sqrt(estica), giro = 0 } = {}) {
  const im = img(n), w = im.width, h = im.height, ha = cheias(n, col, lin), [ox, oy] = apoio ?? [w / 2, h / 2], V = []; for (let j = 0; j <= lin; j++) for (let i = 0; i <= col; i++) { const px = (i / col) * w, py = (j / lin) * h; let qx = px, qy = py; for (const q of juntas) { if (!q) continue; const p = pesoDaDobra(q, px, py); if (!p) continue; const [ax, ay] = q.pivo ?? q.em ?? [0, 0], a = ((q.giro ?? 0) * Math.PI) / 180, X = px - ax, Y = py - ay, c = Math.cos(a) - 1, s = Math.sin(a), z = q.incha ?? 0, [ex, ey] = q.em ?? q.pivo ?? [0, 0]; qx += p * (c * X - s * Y + (q.dx ?? 0) + z * (px - ex)); qy += p * (s * X + c * Y + (q.dy ?? 0) + z * (py - ey)); } V.push([px, py, qx, qy]); }
  plano(k, (c) => { c.translate(x, y); c.rotate((giro * Math.PI) / 180); c.scale((vira ? -1 : 1) * escala * largo, escala * estica); c.translate(-ox, -oy); if (!juntas.some(Boolean)) { c.drawImage(im, 0, 0); return; }
    const tri = (a, b, d) => { const [x0, y0, X0, Y0] = a, [x1, y1, X1, Y1] = b, [x2, y2, X2, Y2] = d, D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), A = ((X1 - X0) * (y2 - y0) - (X2 - X0) * (y1 - y0)) / D, B = ((X2 - X0) * (x1 - x0) - (X1 - X0) * (x2 - x0)) / D, C = ((Y1 - Y0) * (y2 - y0) - (Y2 - Y0) * (y1 - y0)) / D, E = ((Y2 - Y0) * (x1 - x0) - (Y1 - Y0) * (x2 - x0)) / D, mx = (X0 + X1 + X2) / 3, my = (Y0 + Y1 + Y2) / 3, f = (X, Y) => { const l = Math.hypot(X - mx, Y - my) || 1; return [X + ((X - mx) / l) * 1.2, Y + ((Y - my) / l) * 1.2]; }; c.save(); c.beginPath(); c.moveTo(...f(X0, Y0)); c.lineTo(...f(X1, Y1)); c.lineTo(...f(X2, Y2)); c.closePath(); c.clip(); c.transform(A, C, B, E, X0 - A * x0 - B * y0, Y0 - C * x0 - E * y0); const sx = Math.max(0, Math.min(x0, x1, x2) - 3), sy = Math.max(0, Math.min(y0, y1, y2) - 3), sw = Math.min(w - sx, w / col + 6), sh = Math.min(h - sy, h / lin + 6); c.drawImage(im, sx, sy, sw, sh, sx, sy, sw, sh); c.restore(); };
    for (let j = 0; j < lin; j++) for (let i = 0; i < col; i++) { if (!ha[j * col + i]) continue; const a = j * (col + 1) + i; tri(V[a], V[a + 1], V[a + col + 1]); tri(V[a + 1], V[a + col + 2], V[a + col + 1]); } });
}
/** Fala da cena já limpa: volume suavizado, aberta só dentro das palavras e nunca por menos de 0,1 s. Seguir o volume bruto faz a boca tremer. */
const FALAS = new WeakMap();
function falaLimpa(v) {
  if (FALAS.has(v)) return FALAS.get(v); const T = 30, e = v.env, N = Math.ceil((e.length / v.taxa) * T) + 6, L = (v.palavras ?? []).filter((p) => p.ate > p.de), s = new Float32Array(e.length); let m = 0;
  for (let i = 0; i < e.length; i++) { let a = 0, b = 0; for (let j = -8; j <= 8; j++) { const w = Math.exp(-0.5 * (j / 2.8) ** 2); a += w * (e[i + j] ?? 0); b += w; } s[i] = a / b; m = Math.max(m, s[i]); }
  const dentro = (i) => (!L.length || L.some((p) => i / T >= p.de - 0.02 && i / T <= p.ate) ? 1 : 0), forca = Float32Array.from({ length: N }, (_, i) => ((s[Math.round((i / T) * v.taxa)] ?? 0) / (m || 1)) * (0.25 * dentro(i - 1) + 0.5 * dentro(i) + 0.25 * dentro(i + 1))), abre = new Uint8Array(N); let c = false;
  for (let i = 0; i < N; i++) { c = (c ? forca[i] > 0.2 : forca[i] > 0.32) && !!dentro(i); abre[i] = c ? 1 : 0; }
  for (const alvo of [0, 1]) for (let i = 0; i < N; ) { let j = i; while (j < N && abre[j] === abre[i]) j++; if (abre[i] === alvo && j - i < 3 && i > 0 && j < N) abre.fill(alvo ? 0 : 1, i, j); i = j; }
  const r = { abre, forca, T }; FALAS.set(v, r); return r;
}
/** Quanto a boca está aberta agora, de 0 a 1. É 0 entre as palavras e depois da fala. */
function boca(x = lt) { const v = VOZES[CENA.id]; if (!v) return 0; const f = falaLimpa(v), i = Math.round((x - v.inicio) * f.T); return f.abre[i] ? Math.max(0.15, f.forca[i]) : 0; }

/** Que boca fazer agora, pela voz e pela palavra: 'fechada', 'meio', 'aberta', 'larga' ou 'bico'. Troca `vezes` por segundo. */
function formaDaBoca({ vezes = 9, x = lt } = {}) {
  const v = VOZES[CENA.id]; if (!v) return 'fechada'; const q = cadencia(x, vezes), s = q - v.inicio, a = Math.max(boca(q), boca(q + 0.5 / vezes)); if (!a) return 'fechada';
  const p = (v.palavras ?? []).find((w) => s >= w.de && s < w.ate); if (!p) return a > 0.5 ? 'aberta' : 'meio'; const l = semAcento(p.texto).toLowerCase().replace(/[^a-z]/g, '').replace(/qu(?=[ei])/, 'q'), c = l[Math.min(l.length - 1, Math.floor(((s - p.de) / Math.max(0.05, p.ate - p.de)) * l.length))];
  return 'mbp'.includes(c) ? 'fechada' : c === 'a' ? (a > 0.35 ? 'aberta' : 'meio') : 'ei'.includes(c) ? 'larga' : 'ou'.includes(c) ? 'bico' : 'meio';
}
/** Rosto que muda sem tremer o resto: pega de outras imagens só a região da boca ou dos olhos e cola na pose mãe, com borda macia. Devolve um nome, para usar em figura, boneco ou personagem.
 *  colada('ela', [{ de: 'ela-boca-a', em: [512, 610], raio: [90, 60] }]). `ajuste`: [dx, dy, escala] quando a outra imagem saiu um pouco fora do lugar. */
function colada(mae, trechos) {
  const L = trechos.filter((q) => q && q.de && q.de !== mae); if (!L.length) return mae; const n = `${mae}<${L.map((q) => [q.de, ...q.em, ...q.raio, ...(q.ajuste ?? [])].join(',')).join('|')}`;
  COLADAS[n] ??= () => { const i = img(mae), k = tela(i.width, i.height), c = k.getContext('2d'); c.drawImage(i, 0, 0); for (const q of L) { const [x, y] = q.em, [rx, ry] = q.raio, [dx, dy, e] = [q.ajuste?.[0] ?? 0, q.ajuste?.[1] ?? 0, q.ajuste?.[2] ?? 1], j = img(q.de), w = Math.ceil(rx * 2), h = Math.ceil(ry * 2), r = tela(w, h), d = r.getContext('2d');
    d.save(); d.translate(rx, ry); d.scale(rx, ry); const m = d.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, '#000'); m.addColorStop(0.72, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = m; d.fillRect(-1, -1, 2, 2); d.restore(); d.globalCompositeOperation = 'source-in'; const s = (i.width / j.width) * e; d.drawImage(j, rx - x * e + dx, ry - y * e + dy, j.width * s, j.height * s); c.globalCompositeOperation = 'source-atop'; c.drawImage(r, x - rx, y - ry); c.globalCompositeOperation = 'source-over'; } return k; };
  return n;
}

// ---------- luz, poeira e partículas ----------
/** Escurece ou tinge a tela. */
function veu(a, c = '#060a12') { g.fillStyle = rgba(c, a); g.fillRect(0, 0, LARG, ALT); }
const raioDaTela = Math.hypot(LARG, ALT) / Math.hypot(1080, 1920);
/** Bordas escuras. */
function vinheta(a = 0.45, c = '#080a14', dentro = 420) { const q = g.createRadialGradient(CX, CY - 60 * raioDaTela, dentro * raioDaTela, CX, CY, 1180 * raioDaTela); q.addColorStop(0, rgba(c, 0)); q.addColorStop(1, rgba(c, a)); g.fillStyle = q; g.fillRect(0, 0, LARG, ALT); }
/** Mancha de luz na tela. */
function brilho(x, y, r, c, a = 0.5) { g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(0.4, rgba(c, a * 0.4)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, LARG, ALT); g.restore(); }
/** Faixas de sol pela esquerda e poeira no ar. */
function sol(a = 1, c = '#ffbe60') { g.save(); g.globalCompositeOperation = 'screen'; g.scale(LARG / 1080, ALT / 1920); for (const [o, w, al] of [[0, 210, 0.13], [330, 150, 0.09]]) { const q = g.createLinearGradient(0, 300, 900, 1500), s = Math.sin(t * 0.7 + o) * 14; q.addColorStop(0, rgba(c, al * a)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(-60, 140 + o + s); g.lineTo(-60, 140 + o + w + s); g.lineTo(1140, 1250 + o + w * 2.1); g.lineTo(1140, 1250 + o); g.fill(); }
  for (let i = 0; i < 46; i++) { const x = ((sorte(i * 5 + 1) * 1180 + t * (6 + sorte(i) * 16)) % 1180) - 50, y = (((sorte(i * 5 + 2) * 1700 - t * (5 + sorte(i * 3) * 18)) % 1700) + 1700) % 1700 + 80; g.fillStyle = rgba('#ffd696', a * (0.12 + 0.42 * Math.abs(Math.sin(t * 0.9 + i * 2)))); g.beginPath(); g.arc(x, y, 1.4 + sorte(i * 5 + 3) * 3.4, 0, 7); g.fill(); } g.restore(); }
/** Raios girando atrás de um herói. */
function raios(x, y, c, a = 0.12, { n = 22, giro = 6 } = {}) { g.save(); g.translate(x, y); g.rotate((t * giro * Math.PI) / 180); g.fillStyle = cor(c); g.globalAlpha *= a; for (let i = 0; i < n; i++) { const q = (i / n) * TAU, w = (Math.PI / n) * 0.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q - w) * 2600, Math.sin(q - w) * 2600); g.lineTo(Math.cos(q + w) * 2600, Math.sin(q + w) * 2600); g.fill(); } g.restore(); }
/** Luz que sai de um ponto para cima, como caixa ou tela que se abre. */
function jorro(x, y, a, c = '#ffd66e') { g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 + (i - 6.5) * 0.2 + Math.sin(t * 1.3 + i) * 0.05, l = 900 + 300 * Math.sin(t * 2 + i * 3), w = 0.035 + 0.03 * sorte(i), q = g.createRadialGradient(0, 0, 10, 0, 0, l); q.addColorStop(0, rgba(c, a * 0.6)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - w) * l, Math.sin(an - w) * l); g.lineTo(Math.cos(an + w) * l, Math.sin(an + w) * l); g.fill(); } g.restore(); brilho(x, y, 560, c, a); }
/** Pedaços que voam e caem a partir de t0. `imagens`: nomes. `k` acima de 1 joga na direção da câmera. */
function estilhacos(t0, imagens, { x = CX, y = CY, n = 16, forca = 900, vx = 0, gravidade = 1900, escala = 0.5, dura = 1.6, k = 1.1, lento = 1, semente = 3, abre = 2.7, rumo = -90 } = {}) { const u = (lt - t0) * lento; if (u < 0 || u > dura) return; plano(k, (c) => { for (let i = 0; i < n; i++) { const h = (j) => sorte(i * 17 + j + semente * 31), a = (rumo * Math.PI) / 180 + (h(1) - 0.5) * abre, v = forca * (0.35 + 0.8 * h(2)), s = escala * (0.25 + 0.75 * h(4)) * (1 + u * h(3) * 1.7), im = img(imagens[i % imagens.length]); c.save(); c.translate(x + (h(6) - 0.5) * 120 + (Math.cos(a) * v + vx) * u, y + (h(7) - 0.5) * 160 + Math.sin(a) * v * u + gravidade * u * u * 0.5); c.rotate(u * (h(5) - 0.5) * 14 + i); c.globalAlpha *= entre01((dura - u) / 0.25); c.drawImage(im, (-im.width * s) / 2, (-im.height * s) / 2, im.width * s, im.height * s); c.restore(); } }); }
/** Nuvem que abre e some. Use uma imagem de poeira ou fumaça com transparência; sem imagem, o palco desenha uma. */
function nuvem(t0, { x = CX, y = CY, escala = 1, dura = 1.2, cresce = 1.1, opaco = 1, k = 1.05, giro = 0, sobe = 0, imagem = '', c: tom = '#d8c9b4' } = {}) { const u = (lt - t0) / dura; if (u < 0 || u > 1) return; const im = imagem ? img(imagem) : camada('nuvem' + tom, 700, 700, (c) => { c.filter = 'blur(16px)'; for (let i = 0; i < 46; i++) { const a = sorte(i) * TAU, r = Math.sqrt(sorte(i + 60)) * 210; c.fillStyle = rgba(tom, 0.1 + 0.16 * sorte(i + 9)); c.beginPath(); c.arc(350 + Math.cos(a) * r, 350 + Math.sin(a) * r * 0.8, 40 + sorte(i + 30) * 80, 0, 7); c.fill(); } }); plano(k, (c) => { const e = escala * (0.35 + cresce * curva.chega(u)); c.translate(x, y - sobe * u); c.rotate(giro + u * 0.35); c.globalAlpha *= opaco * Math.min(1, u * 14) * (1 - u) ** 1.3; c.drawImage(im, (-im.width * e) / 2, (-im.height * e) / 2, im.width * e, im.height * e); }); }
/** Estrelinhas que explodem na tela. */
function faiscas(t0, x, y, { n = 26, forca = 1, cores = ['destaque', 'papel'], dura = 1 } = {}) { const u = (lt - t0) / dura; if (u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const a = sorte(i * 3) * TAU, v = (380 + sorte(i * 3 + 1) * 620) * forca * curva.chega(passo(u, 0, 0.9)), s = (10 + sorte(i * 3 + 2) * 22) * (1 - u); g.save(); g.translate(x + Math.cos(a) * v, y + Math.sin(a) * v + u * u * 160); g.rotate(i + u * 3); g.fillStyle = cor(cores[i % cores.length]); g.globalAlpha *= 1 - u; g.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? s * 0.3 : s; g.lineTo(Math.cos((q * Math.PI) / 4) * r, Math.sin((q * Math.PI) / 4) * r); } g.fill(); g.restore(); } }
/** Anéis de som. */
function ondas(x, y, a = 0.3, c = '#fff1d8') { g.save(); for (let i = 0; i < 4; i++) { const u = (lt * 2.2 + i / 4) % 1; g.strokeStyle = rgba(c, a * (1 - u)); g.lineWidth = 18 * (1 - u) + 3; g.beginPath(); g.ellipse(x, y, 160 + 760 * u, 150 + 700 * u, 0, 0, 7); g.stroke(); } g.restore(); }
/** Clarão que some. */
function clarao(t0, dura = 0.3, a = 0.8, c = '#ffe8aa') { const u = (lt - t0) / dura; if (u >= 0 && u < 1) veu(a * (1 - u) ** 3, c); }

// ---------- produto em partes ----------
/** Pilha de partes com foco que percorre uma por uma. partes = nomes, da frente para o fundo. `focos`: instante em que cada uma fica nítida.
 *  `abre` e `fecha`: instantes em que a pilha se separa e se junta. Devolve o índice em foco, ou -1. */
function partes(lista, { abre, focos, fecha = 99, x = CX, y = CY - 60 * raioDaTela, tamanho = 1.1 * Math.min(1, ALT / 1920), distancia = 690, dx = 92 }) {
  const ab = curva.passa(passo(lt, abre, abre + 0.47), 1.25), fe = curva.parte(passo(lt, fecha, fecha + 0.2)), q = ab * (1 - fe); if (lt < abre || q <= 0.002 || lt > fecha + 0.2) return -1;
  let foco = 0; for (let i = 1; i < lista.length; i++) foco += curva.vaivem(passo(lt, focos[i] - 0.1, focos[i] + 0.16)); const perto = curva.vaivem(passo(lt, abre + 0.05, abre + 0.37)), z = mistura(0.55, 1, perto) * (1 - 0.42 * fe) * tamanho * (1 + 0.03 * Math.sin(lt * 0.9)), vivo = lt * 2.1; foco = mistura((lista.length - 1) / 2, foco, perto * (1 - fe));
  for (let i = lista.length - 1; i >= 0; i--) { const d = i - foco, r = entre01(Math.abs(d) * 26 * perto * (1 - fe), 0, 30), px = x + d * dx * z * q + Math.cos(vivo * 0.8 + i) * 6, py = y - d * distancia * q * z + Math.sin(vivo + i * 1.7) * 9 * q, im = img(lista[i]), s = (900 / Math.max(im.width, im.height)) * z, N = [0, 7, 16, 30]; let a = 0; while (a < 2 && r > N[a + 1]) a++; const f = entre01((r - N[a]) / (N[a + 1] - N[a]));
    g.save(); g.translate(px, py); g.rotate(((d * -5 * q + 2 * Math.sin(vivo * 0.7 + i)) * Math.PI) / 180); if (Math.abs(d) > 0.5 && perto > 0.5 && !fe) g.filter = `brightness(${mistura(1, 0.62, entre01(Math.abs(d) - 0.3))})`; const des = (b, o) => { if (o <= 0) return; g.globalAlpha = o; const p = b ? desfocada(lista[i], b) : { c: im, w: im.width, h: im.height }; g.drawImage(p.c, (-p.w * s) / 2, (-p.h * s) / 2, p.w * s, p.h * s); }; if (r < 5) { g.shadowColor = 'rgba(10,4,0,.5)'; g.shadowBlur = 60; g.shadowOffsetY = 34; } des(N[a], Math.min(1, ab * 5)); g.shadowColor = 'transparent'; des(N[a + 1], f); g.restore(); }
  return Math.round(foco);
}

// ---------- texto ----------
const semAcento = (s) => s.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
const fonte = (papel, tam) => { const f = VIDEO.letras[papel] || VIDEO.letras.titulo; return `${f.italico ? 'italic ' : ''}${f.peso} ${tam}px "${f.familia}"`; };
/** Escreve um texto de video.json pelo id. A pessoa muda palavras, tempo, cor e tamanho no editor: nunca escreva a frase no código.
 *  O texto diminui ou quebra em linhas sozinho para caber em `largura`. `y` é o meio do bloco.
 *  jeito: 'palavras' (uma a uma), 'bloco', 'letras', 'carimbo' (chega grande e bate), 'escreve' (máquina). */
function texto(id, { x = CX, y = Math.round(ALT * 0.19375), tam = 120, cor: c0 = 'papel', papel = 'titulo', jeito = 'palavras', largura = LARG - 140, giro = 0, treme: tr = 0, cai = null, fundo = null, contorno = null, sombra = true, passo: ps = 0.1, alinha = 'centro', caixaAlta = false } = {}) {
  const d = CENA.textos.find((q) => q.id === id); if (!d) { AVISOS.add(`A cena ${CENA.id} usa o texto ${id}, que não está em video.json`); return null; } if (!d.texto.trim()) return null; const em = d.em, ate = d.ate ?? DUR, s = lt - em; if (s < -0.04 || lt >= ate) return null;
  tam *= d.tamanho ?? 1; const c = d.cor || c0, dito = caixaAlta ? d.texto.toLocaleUpperCase('pt-BR') : d.texto; g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  const linhas = guardada(`t:${dito}|${tam}|${largura}|${fonte(papel, 1)}`, () => { let k = tam, L; for (let n = 0; n < 40; n++) { g.font = fonte(papel, k); const e = k * 0.24; L = [[]]; let w = 0; const forcadas = dito.split('\n'); forcadas.forEach((tr_, q) => { if (q) { L.push([]); w = 0; } for (const p of tr_.split(/\s+/).filter(Boolean)) { const l = g.measureText(p).width; if (w && w + e + l > largura && k <= tam * 0.74) { L.push([]); w = 0; } w += (w ? e : 0) + l; L.at(-1).push([p, l]); } }); const maior = Math.max(...L.map((q) => q.reduce((a, b) => a + b[1], 0) + e * (q.length - 1))); if (maior <= largura) break; k *= 0.94; } return { k, L }; });
  const { k, L } = linhas, esp = k * 0.24, alt = k * 1.06, sai = passo(lt, ate - 0.14, ate), tempos = VOZES[CENA.id]?.palavras; let n = 0, iv = 0; g.font = fonte(papel, k);
  const total = L.map((q) => q.reduce((a, b) => a + b[1], 0) + esp * (q.length - 1)), W = Math.max(...total);
  if (fundo) { const p = curva.passa(passo(s, 0, 0.2), 1.8); g.save(); g.translate(x, y); g.rotate(((giro + 4 * assenta(s, 2.5, 8)) * Math.PI) / 180); g.scale(mistura(0.6, 1, p), mistura(0.6, 1, p)); g.globalAlpha *= Math.min(1, p * 3) * (1 - sai); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 34; g.shadowOffsetY = 14; g.fillStyle = cor(fundo); g.beginPath(); g.roundRect(-W / 2 - k * 0.6, (-L.length * alt) / 2 - k * 0.32, W + k * 1.2, L.length * alt + k * 0.6, k * 0.4); g.fill(); g.restore(); }
  L.forEach((lin, j) => { let px = alinha === 'esquerda' ? x : x - total[j] / 2; const py = y + (j - (L.length - 1) / 2) * alt + k * 0.35; for (const [p, l] of lin) {
    let t0 = jeito === 'palavras' && !fundo ? n * ps : 0; if (tempos && d.comVoz) { const q = semAcento(p), z = tempos.findIndex((v, m) => m >= iv && semAcento(v.texto) === q); if (z >= 0) { t0 = Math.max(0, tempos[z].de + VOZES[CENA.id].inicio - em); iv = z + 1; } }
    const pedacos = jeito === 'letras' || jeito === 'escreve' ? [...p] : [p]; let lx = px; pedacos.forEach((q, m) => { const lw = pedacos.length > 1 ? g.measureText(q).width : l, a = t0 + (jeito === 'letras' || jeito === 'escreve' ? (n * 4 + m) * 0.03 : 0), e = passo(s, a - 0.04, a + (jeito === 'escreve' ? 0.001 : 0.18)), cx = lx + lw / 2; lx += lw; if (e <= 0 || sai >= 1) return; let dx = 0, dy = fundo ? 0 : (1 - curva.chegaForte(e)) * 30 - sai * 22, r = 0, z = fundo ? 1 : mistura(jeito === 'carimbo' ? 1.7 : 0.72, 1, jeito === 'carimbo' ? curva.chegaForte(e) : curva.passa(e, 1.9));
      if (cai != null && lt > cai) { const u = lt - cai, h = sorte(n + k); dy += -520 * u * (0.6 + h) + 2700 * u * u; dx = ((h - 0.5) * 500 + (cx - CX) * 2.6 + (n % 2 ? 260 : -260)) * u; r = (h - 0.5) * 7 * u; } if (tr) { dx += tr * tremor(lt + n, n); dy += tr * tremor(lt * 1.1 + n, n + 4); }
      g.save(); if (giro && fundo) { g.translate(x, y); g.rotate(((giro + 4 * assenta(s, 2.5, 8)) * Math.PI) / 180); g.translate(-x, -y); } g.translate(cx + dx, py + dy); g.rotate(r + (fundo ? 0 : (giro * Math.PI) / 180)); g.translate(0, -k * 0.35); g.scale(z, z); g.translate(0, k * 0.35); g.globalAlpha *= Math.min(1, e * 3) * (1 - sai); if (contorno) { g.lineJoin = 'round'; g.lineWidth = k * 0.14; g.strokeStyle = cor(contorno); g.strokeText(q, 0, 0); } g.fillStyle = cor(c); if (sombra && !fundo) { g.shadowColor = 'rgba(12,6,2,.62)'; g.shadowBlur = 30; g.shadowOffsetY = 8; g.fillText(q, 0, 0); g.shadowBlur = 8; g.shadowOffsetY = 3; } g.fillText(q, 0, 0); g.restore(); });
    px += l + esp; n++; } });
  g.restore(); return { x: x - W / 2, y: y - (L.length * alt) / 2, w: W, h: L.length * alt };
}
/** Placa com texto, para nomear uma parte do produto. */
const etiqueta = (id, o = {}) => texto(id, { y: Math.round((ALT * 1450) / 1920), tam: 74, fundo: 'destaque', cor: 'tinta', giro: -3, ...o });

// ---------- desenho à mão: personagem e objeto feitos só de código ----------
/** Curva macia que passa pelos pontos. */
function forma(p, fechada = true, tensao = 1) { const q = new Path2D(), n = p.length, a = (i) => (fechada ? p[(i + n) % n] : p[entre01(i, 0, n - 1)]); q.moveTo(...p[0]); for (let i = 0; i < (fechada ? n : n - 1); i++) { const w = a(i - 1), b = a(i), c = a(i + 1), d = a(i + 2), m = tensao / 6; q.bezierCurveTo(b[0] + (c[0] - w[0]) * m, b[1] + (c[1] - w[1]) * m, c[0] - (d[0] - b[0]) * m, c[1] - (d[1] - b[1]) * m, c[0], c[1]); } if (fechada) q.closePath(); return q; }
const oval = (x, y, a, b = a, r = 0) => { const q = new Path2D(); q.ellipse(x, y, Math.abs(a), Math.abs(b), r, 0, TAU); return q; };
const caixa = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; };
const poligono = (p) => { const q = new Path2D(); p.forEach((a, i) => (i ? q.lineTo(...a) : q.moveTo(...a))); q.closePath(); return q; };
/** Desenha dentro de uma posição, giro em radianos e escala. */
function em(x, y, r, sx, sy, f) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); f(g); g.restore(); }
const pinta = (q, c) => { g.fillStyle = cor(c); g.fill(q); };
const traco = (q, w, c = '#1d1220') => { g.strokeStyle = cor(c); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(q); };
/** Forma com luz, sombra chapada e contorno, como em desenho animado. `dentro` desenha detalhes presos à forma. */
function chapado(q, claro, escuro, { dx = -16, dy = -14, linha = 9, tinta = '#1d1220', dentro } = {}) { g.save(); g.clip(q); g.fillStyle = cor(escuro || claro); g.fill(q); if (escuro) { g.translate(dx, dy); g.fillStyle = cor(claro); g.fill(q); g.translate(-dx, -dy); } if (dentro) dentro(g); g.restore(); if (linha) { traco(q, linha, tinta); g.save(); g.translate(1.5, 2.5); traco(q, linha * 0.8, tinta); g.restore(); } }
/** Braço ou perna: curva grossa com contorno. */
function membro(p, larg, claro, escuro, { linha = 9, tinta = '#1d1220', tensao = 0.9 } = {}) { const q = forma(p, false, tensao); if (linha) traco(q, larg + linha * 2, tinta); traco(q, larg, escuro || claro); if (escuro) { g.save(); g.translate(-larg * 0.1, -larg * 0.08); traco(q, larg * 0.74, claro); g.restore(); } }
/** Cotovelo ou joelho: dado o ombro a e a mão b, devolve [dobra, ponta]. `lado` 1 ou -1 escolhe para onde dobra. */
function junta(a, b, l1, l2, lado = 1) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 1; if (d > m) { b = [a[0] + (dx / d) * m, a[1] + (dy / d) * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const an = Math.atan2(dy, dx) + Math.acos(entre01((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * lado; return [[a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1], b]; }
/** Linha de caneta que respira, redesenhada 8 vezes por segundo. `ate` de 0 a 1 vai riscando. `miolo` pinta fora do registro. */
function rabisco(p, { larg = 9, tinta = '#23242c', miolo = null, fechada = false, semente = 1, treme: a = 2.4, ate = 1, dx = 9, dy = 8 } = {}) { if (ate <= 0) return; const f = Math.floor(t * 8), j = (s, k) => p.map(([x, y], i) => [x + (sorte(f * 7 + i * 3 + s * 31) - 0.5) * k * 2, y + (sorte(f * 11 + i * 5 + s * 17) - 0.5) * k * 2]); if (miolo) { g.save(); g.globalAlpha *= entre01(ate * 2 - 0.6); g.translate(dx, dy); pinta(forma(j(semente + 9, a * 0.6), fechada), miolo); g.restore(); } g.save(); if (ate < 1) { const q = fechada ? [...p, p[0]] : p, L = q.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]), 0) * 1.12; g.setLineDash([L * ate, 99999]); } if (larg) { traco(forma(j(semente, a), fechada), larg, tinta); traco(forma(j(semente + 4, a * 0.8), fechada), larg * 0.45, tinta); } g.restore(); }
/** Grão de filme. */
function grao(a = 0.12) { const n = camada('grao', 512, 512, (c) => { const d = c.createImageData(512, 512); let s = 9; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = (s / 2147483647) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }), k = Math.floor(t * 30); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; for (let y = -sorte(k + 9) * 500; y < ALT; y += 512) for (let x = -sorte(k) * 500; x < LARG; x += 512) g.drawImage(n, x, y); g.restore(); }
/** Película velha: riscos, pó, tremor de luz e bordas. */
function pelicula(a = 1) { const k = Math.floor(t * 15); g.save(); veu(0.05 * a * sorte(k), '#000000'); g.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) if (sorte(k * 3 + i) > 0.55) { const x = sorte(Math.floor(k / 4) + i * 9) * LARG; g.globalAlpha = 0.5 * a; g.lineWidth = 1 + sorte(k + i) * 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6 * ruido(k, i), ALT); g.stroke(); } g.globalAlpha = 0.6 * a; for (let i = 0; i < 9; i++) { g.fillStyle = sorte(k + i) > 0.5 ? '#111' : '#eee'; g.beginPath(); g.ellipse(sorte(k * 5 + i) * LARG, sorte(k * 7 + i) * ALT, 2 + sorte(i + k) * 6, 2 + sorte(i * 2 + k) * 4, i, 0, 7); g.fill(); } g.restore(); grao(0.2 * a); vinheta(0.7 * a, '#000000', 480); }
/** Íris que fecha ou abre em (x, y). r = raio visível. */
function iris(x, y, r, c = '#000000') { const q = new Path2D(); q.rect(-10, -10, LARG + 20, ALT + 20); q.arc(x, y, Math.max(0, r), 0, TAU, true); g.fillStyle = cor(c); g.fill(q); }
