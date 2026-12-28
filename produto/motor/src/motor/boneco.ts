// Personagem articulado: uma imagem só vira boneco. A malha dobra nas juntas, e cada ponto segue o membro mais próximo por dentro do desenho.
import { Container, Graphics, Mesh, MeshGeometry, Sprite, type Texture } from 'pixi.js';
import { PONTOS, type Cena, type Item, type Personagem } from '../nucleo/receita'; import { limitar, sorteio, suave } from '../nucleo/tempo'; import { LADO, type Imagem } from './recursos';
type P = [number, number]; type Junta = keyof typeof PONTOS;
const G = 60, N = 40, OSSOS = ['tronco', 'cabeca', 'bracoE', 'bracoD', 'pernaE', 'pernaD'] as const;
/** a: giro na junta. b: dobra ao longo do membro. Graus. */
type Pose = { a: number[]; b: number[]; sy: number; rot: number; dx: number; dy: number };

/** Peso de cada membro em cada célula. A distância corre por dentro do desenho, para o braço junto do corpo não arrastar o corpo. */
function pesos(im: Imagem, J: Record<Junta, P>) {
  const c = document.createElement('canvas'); c.width = c.height = G; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im.tela, 0, 0, G, G); const d = g.getImageData(0, 0, G, G).data, k = im.chave;
  const dentro = Array.from({ length: G * G }, (_, i) => (k ? (d[i * 4 + 1] - Math.max(d[i * 4], d[i * 4 + 2])) / Math.max(1, k[1] - Math.max(k[0], k[2])) < 0.6 : d[i * 4 + 3] > 60));
  const meio = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]), bacia = meio(J.quadrilE, J.quadrilD, 0.5);
  const segs: [P, P, number][] = [[J.pescoco, bacia, dist(J.ombroE, J.ombroD) * 0.42], [meio(J.pescoco, J.cabeca, 0.2), J.cabeca, dist(J.pescoco, J.cabeca) * 0.4], [meio(J.ombroE, J.maoE, 0.14), J.maoE, 0], [meio(J.ombroD, J.maoD, 0.14), J.maoD, 0], [meio(J.quadrilE, J.peE, 0.16), J.peE, 0], [meio(J.quadrilD, J.peD, 0.16), J.peD, 0]];
  const D = segs.map(([a, b, raio]) => {
    const q = new Float32Array(G * G).fill(1e9), fila: number[] = []; for (let i = 0; i <= 60; i++) { const [x, y] = meio(a, b, i / 60), n = limitar(Math.floor(y / LADO * G), 0, G - 1) * G + limitar(Math.floor(x / LADO * G), 0, G - 1); if (q[n] > 0) { q[n] = 0; fila.push(n); } }
    for (let h = 0; h < fila.length; h++) { const n = fila[h], x = n % G, y = (n / G) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= G || Y >= G) continue; const m = Y * G + X, v = q[n] + Math.hypot(dx, dy) * (dentro[m] ? 1 : 7); if (v < q[m] - 1e-4) { q[m] = v; fila.push(m); } } }
    return q.map((v) => Math.max(0, v - (raio / LADO) * G));
  });
  return (x: number, y: number): number[] => { // entre células, média das quatro vizinhas
    const u = limitar((x / LADO) * G - 0.5, 0, G - 1.001), v = limitar((y / LADO) * G - 0.5, 0, G - 1.001), i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const w = D.map((q) => { const z = q[j * G + i] * (1 - fx) * (1 - fy) + q[j * G + i + 1] * fx * (1 - fy) + q[(j + 1) * G + i] * (1 - fx) * fy + q[(j + 1) * G + i + 1] * fx * fy; return z; }), m = Math.min(...w), e = w.map((z) => Math.exp(-(z - m) / 1.5)), s = e.reduce((a, b) => a + b); return e.map((z) => z / s);
  };
}
const sen = Math.sin, abs = Math.abs;
/** O que o corpo faz em cada ação. Só depende do tempo. `lado` 1: levanta o braço direito de quem olha. */
function pose(acao: Item['acao'], t: number, E: number, v: number, alto: [number, number], falando: number): Pose {
  const q = t * v, o: Pose = { a: [0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0], sy: 1 + sen(q * 2.6) * 0.012 * E, rot: 0, dx: 0, dy: 0 }, a = o.a, b = o.b, chega = suave(limitar(q / 0.35)), e = 0.55 + 0.45 * E;
  const sobe = (i: 2 | 3, k: number) => { a[i] += (i === 2 ? 1 : -1) * alto[i - 2] * k; }; // k = 1 deixa o braço para cima
  a[1] = sen(q * 1.7) * 2.2 * E; a[2] = sen(q * 2.6) * 2.5 * E; a[3] = -sen(q * 2.6 + 0.4) * 2.5 * E;
  if (falando > 0) { a[1] += sen(q * 7.1) * 3 * E * falando; o.sy += sen(q * 9.3) * 0.012 * E * falando; if (acao === 'parado') acao = 'falar'; }
  switch (acao) {
    case 'falar': a[3] += (-14 - 12 * sen(q * 3.7)) * E; b[3] += -16 * E * (0.5 + 0.5 * sen(q * 4.4)); a[2] += (6 + 8 * sen(q * 2.9 + 1)) * E; o.rot = sen(q * 1.9) * 1.4 * E; break;
    case 'acenar': sobe(3, chega * 0.92); b[3] += sen(q * 11) * 26 * e * chega; a[3] += sen(q * 11) * 7 * e; a[1] += 5 * E * chega; o.rot = sen(q * 5.5) * 1.6 * E; break;
    case 'apontar': { const g = 1 + 0.08 * sen(q * 6) * (1 - limitar(q - 0.4)); sobe(3, chega * 0.55 * g); a[1] += 6 * E * chega; o.rot = 2.5 * E * chega; break; }
    case 'andar': { const p = q * 7.2; a[4] = sen(p) * 20 * e; a[5] = -sen(p) * 20 * e; b[4] = Math.max(0, sen(p + 1.4)) * 14 * e; b[5] = Math.max(0, sen(p + 1.4 + Math.PI)) * 14 * e; a[2] += -sen(p) * 16 * e; a[3] += sen(p) * 16 * e; o.dy = -abs(sen(p)) * 16 * e; o.rot = 2 * E + sen(p) * 1.4 * E; a[1] += sen(p * 2) * 2.4 * E; break; }
    case 'correr': { const p = q * 13; a[4] = sen(p) * 30 * e; a[5] = -sen(p) * 30 * e; b[4] = Math.max(0, sen(p + 1.4)) * 26 * e; b[5] = Math.max(0, sen(p + 1.4 + Math.PI)) * 26 * e; a[2] += -sen(p) * 26 * e; a[3] += sen(p) * 26 * e; o.dy = -abs(sen(p)) * 34 * e; o.rot = sen(p * 2) * 3 * E; a[1] += sen(p * 2 + 1) * 4 * E; o.sy *= 1 + 0.03 * E * sen(p * 2); break; }
    case 'pular': case 'comemorar': { // agacha, estica no ar, amassa na chegada
      const p = (q % 0.95) / 0.95, ar = limitar((p - 0.2) / 0.55), h = 4 * ar * (1 - ar), ag = p < 0.2 ? sen((p / 0.2) * Math.PI) : p > 0.75 ? sen(((p - 0.75) / 0.25) * Math.PI) * 0.8 : 0; o.dy = -h * (acao === 'pular' ? 180 : 80) * e; o.sy *= 1 - 0.17 * ag * e + 0.08 * h * E; const k = acao === 'comemorar' ? 0.75 + 0.25 * h : h * 0.6 - ag * 0.12; sobe(2, k * chega); sobe(3, k * chega); b[2] = sen(q * 13) * 9 * e; b[3] = -b[2]; a[4] += h * 12 * e; a[5] -= h * 12 * e; a[1] += (h - ag) * -3 * E; break; }
    case 'pensar': a[1] += (9 + sen(q * 1.4) * 4) * E * chega; sobe(3, 0.45 * chega); b[3] += -75 * chega; o.rot = sen(q * 1.2) * 1.5 * E; break;
    case 'negar': a[1] += sen(q * 9) * 9 * e; sobe(2, 0.28 * chega); sobe(3, 0.28 * chega); b[2] = sen(q * 9) * 10 * e; b[3] = b[2]; o.rot = -sen(q * 9) * 1.6 * E; break;
    case 'susto': { const p = limitar(q / 0.5), pulo = sen(p * Math.PI); o.dy = -pulo * 110 * e; o.sy *= 1 + 0.16 * pulo * e - 0.12 * Math.exp(-((q - 0.55) ** 2) * 90) * e; sobe(2, 0.7 * chega); sobe(3, 0.7 * chega); const tr = sen(q * 38) * 2.2 * e * limitar(q - 0.3); a[2] += tr; a[3] -= tr; a[1] += tr; o.rot = -4 * E * chega; break; }
    case 'triste': a[1] += (13 + sen(q * 1.1) * 2) * E * chega; a[2] -= 7 * E * chega; a[3] += 7 * E * chega; o.sy *= 1 - 0.035 * e * chega; o.rot = 2 * E * chega; break;
  }
  return o;
}
const VOGAL: Record<string, [number, number]> = { a: [0.85, 1], e: [1.05, 0.55], i: [1.1, 0.34], o: [0.68, 0.9], u: [0.48, 0.6] };
/** Forma da boca pelo som da palavra falada: largura e abertura. Nulo quando ninguém fala. */
function boca(c: Cena, tl: number, fala: Item['fala'], dela: boolean): [number, number] | null {
  if (fala === 'nunca' || (fala === 'auto' && !dela)) return null;
  const da = (w: string, p: number): [number, number] => { const v = [...w.toLocaleLowerCase('pt-BR').normalize('NFD')].filter((x) => /[a-z]/.test(x)), l = v[Math.min(v.length - 1, Math.floor(p * v.length))] ?? 'a'; return VOGAL[l] ?? (/[mbp]/.test(l) ? [0.9, 0.05] : [0.85, 0.3]); };
  if (c.voz?.palavras.length) { const t = tl - c.voz.inicio, w = c.voz.palavras.find((p) => t >= p.de && t < p.ate); return w ? da(w.texto, (t - w.de) / Math.max(0.05, w.ate - w.de)) : t > 0 && t < c.voz.duracao ? [0.9, 0.05] : null; }
  if (fala === 'auto' && !c.fala.trim()) return null; const txt = c.fala.trim() || c.texto.linha + ' ' + c.texto.destaque || 'ola tudo bem', k = Math.floor((tl - 0.15) * 14); if (k < 0 || (c.fala.trim() && k > txt.length)) return fala === 'sempre' && k >= 0 ? da('ola ou ea', (k % 9) / 9) : null; const ch = txt[k % txt.length]; return /\s|[.,!?]/.test(ch) ? [0.9, 0.05] : da(ch, 0);
}
/** Cor da pele perto do ponto, para a pálpebra e a base da boca. */
function pele(im: Imagem, x: number, y: number) { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d', { willReadFrequently: true })!, k = im.tela.width / LADO; g.drawImage(im.tela, x * k - 5, y * k - 5, 10, 10, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }

export type Boneco = { atualizar: (tl: number) => { alto: number; maos: number[] } };
export function boneco(no: Container, tex: Texture, sombra: Texture | null, img: Imagem, i: Pick<Item, 'acao' | 'exagero' | 'ritmo' | 'traco' | 'fala'>, p: Personagem | undefined, c: Cena, sem: number): Boneco {
  const L = img.limites, em = (q: readonly number[]): P => [(L.x0 + (L.x1 - L.x0) * q[0]) * LADO, (L.y0 + (L.y1 - L.y0) * q[1]) * LADO], J = Object.fromEntries(Object.entries(PONTOS).map(([k, v]) => [k, em(p?.pontos[k as Junta] ?? v)])) as Record<Junta, P>;
  const rigido = i.acao === 'nenhuma', peso = rigido ? () => [1, 0, 0, 0, 0, 0] : pesos(img, J), base = Math.max(J.peE[1], J.peD[1]), meioX = (J.peE[0] + J.peD[0]) / 2, W = (L.x1 - L.x0) * LADO, H = (L.y1 - L.y0) * LADO;
  const xs = Array.from({ length: N + 1 }, (_, k) => limitar((L.x0 - 0.01 + ((L.x1 - L.x0 + 0.02) * k) / N)) * LADO), ys = Array.from({ length: N + 1 }, (_, k) => limitar((L.y0 - 0.01 + ((L.y1 - L.y0 + 0.02) * k) / N)) * LADO), n = (N + 1) ** 2;
  const orig = new Float32Array(n * 2), uv = new Float32Array(n * 2), ws: number[][] = [], idx = new Uint32Array(N * N * 6); for (let y = 0, k = 0; y <= N; y++) for (let x = 0; x <= N; x++, k++) { orig[k * 2] = xs[x]; orig[k * 2 + 1] = ys[y]; uv[k * 2] = xs[x] / LADO; uv[k * 2 + 1] = ys[y] / LADO; ws.push(peso(xs[x], ys[y])); }
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x; idx.set([a, a + 1, a + N + 2, a, a + N + 2, a + N + 1], k); k += 6; }
  const geo = new MeshGeometry({ positions: orig.slice(), uvs: uv, indices: idx }), dentro = new Container(); dentro.position.set(-LADO / 2, -LADO / 2); no.addChild(dentro);
  if (sombra) { const s = new Mesh({ geometry: geo, texture: sombra }); s.tint = 0; s.alpha = 0.34; s.position.set(24, 34); dentro.addChild(s); } const malha = new Mesh({ geometry: geo, texture: tex }); dentro.addChild(malha);
  // juntas: de onde gira e até onde vai
  const eixo: [P, P][] = [[J.pescoco, J.pescoco], [J.pescoco, J.cabeca], [J.ombroE, J.maoE], [J.ombroD, J.maoD], [J.quadrilE, J.peE], [J.quadrilD, J.peD]], comp = eixo.map(([a, b]) => Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])));
  // quanto cada braço ainda pode levantar, partindo da pose do desenho até quase vertical
  const angulo = ([a, b]: [P, P], lado: number) => (Math.atan2(b[1] - a[1], (b[0] - a[0]) * lado) * 180) / Math.PI, alto: [number, number] = [limitar(angulo(eixo[2], -1) + 62, 8, 125), limitar(angulo(eixo[3], 1) + 62, 8, 125)];
  const mover = (x: number, y: number, w: number[], o: Pose): P => {
    let X = 0, Y = 0; for (let k = 0; k < 6; k++) { if (w[k] < 0.004) continue; let px = x, py = y; if (k) { const [a, b] = eixo[k], u = limitar(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (comp[k] * comp[k])), g1 = (o.a[k] * Math.PI) / 180, g2 = (o.b[k] * Math.PI) / 180;
        if (o.b[k] && u > 0.42) { const mx = a[0] + (b[0] - a[0]) * 0.45, my = a[1] + (b[1] - a[1]) * 0.45, g = g2 * suave((u - 0.42) / 0.22), co = Math.cos(g), se = Math.sin(g), dx = px - mx, dy = py - my; px = mx + dx * co - dy * se; py = my + dx * se + dy * co; }
        const co = Math.cos(g1), se = Math.sin(g1), dx = px - a[0], dy = py - a[1]; px = a[0] + dx * co - dy * se; py = a[1] + dx * se + dy * co; } X += px * w[k]; Y += py * w[k]; }
    // corpo inteiro: estica e amassa a partir do chão, e inclina
    const sx = 1 / Math.sqrt(o.sy); let dx = (X - meioX) * sx, dy = (Y - base) * o.sy; const r = (o.rot * Math.PI) / 180, co = Math.cos(r), se = Math.sin(r); return [meioX + dx * co - dy * se + o.dx, base + dx * se + dy * co + o.dy];
  };
  // rosto: pálpebras e boca por cima, presas à cabeça
  const rosto = new Container(); dentro.addChild(rosto); const peca = (q: P | null | undefined, faz: (g: Graphics, x: number, y: number) => void) => { if (!q) return null; const e = em(q), z = new Container(), g = new Graphics(); z.addChild(g); rosto.addChild(z); faz(g, e[0], e[1]); return { z, g, x: e[0], y: e[1], w: peso(e[0], e[1]) }; };
  const ro = (p?.olho ?? 0.045) * H, olhos = [p?.olhoE, p?.olhoD].map((q) => peca(q, (g, x, y) => { const cor = pele(img, x, y - ro * 1.5); g.ellipse(0, 0, ro * 1.06, ro * 1.12).fill(cor); g.moveTo(-ro * 0.95, ro * 0.2).quadraticCurveTo(0, ro * 0.75, ro * 0.95, ro * 0.2).stroke({ width: Math.max(4, ro * 0.2), color: '#1c1512', cap: 'round' }); }));
  const rb = (p?.bocaTam ?? 0.07) * H, corBoca = p?.boca ? pele(img, em(p.boca)[0] + rb * 1.5, em(p.boca)[1] - rb * 0.2) : '#000000', bocaP = peca(p?.boca, () => {});
  const r = sorteio(sem + 5), fase = r() * 2, pisca = (t: number) => { const q = (t + fase) % 2.9; return q < 0.13 || (q > 1.55 && q < 1.65 && fase > 1); }, dela = !!p && (c.quem === p.id || c.atores.length + 0 === 1);
  const prende = (q: { z: Container; x: number; y: number; w: number[] }, o: Pose) => { const [x, y] = mover(q.x, q.y, q.w, o), [x2, y2] = mover(q.x + 10, q.y, q.w, o); q.z.position.set(x, y); q.z.rotation = Math.atan2(y2 - y, x2 - x); };
  const pm = [peso(...J.maoE), peso(...J.maoD)], pos = geo.getBuffer('aPosition').data as Float32Array;
  return { atualizar: (tl) => {
    const t = Math.max(0, tl), bo = boca(c, tl, i.fala, dela), o = rigido ? { a: [0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0], sy: 1, rot: 0, dx: 0, dy: 0 } : pose(i.acao, t, i.exagero, i.ritmo, alto, bo ? 1 : 0), f = Math.floor(t * 8) % 4, z = i.traco * 3.2;
    for (let k = 0; k < n; k++) { const x = orig[k * 2], y = orig[k * 2 + 1]; let [X, Y] = mover(x, y, ws[k], o); if (z) { X += Math.sin(y * 0.031 + f * 2.1) * Math.cos(x * 0.022 + f * 4.7) * z; Y += Math.cos(x * 0.034 + f * 3.3) * Math.sin(y * 0.019 + f * 1.3) * z; } pos[k * 2] = X; pos[k * 2 + 1] = Y; }
    geo.getBuffer('aPosition').update(); const pi = pisca(t) && i.acao !== 'susto'; for (const q of olhos) if (q) { q.z.visible = pi; if (pi) prende(q, o); }
    if (bocaP) { bocaP.z.visible = !!bo; if (bo) { prende(bocaP, o); const g = bocaP.g, [lw, ab] = bo, E = 0.8 + i.exagero * 0.25, a = rb * lw, h = rb * ab * 0.8 * E; g.clear().ellipse(0, 0, rb * 1.3, rb * 0.98).fill(corBoca); if (ab < 0.12) g.moveTo(-a * 0.8, 0).quadraticCurveTo(0, rb * 0.2, a * 0.8, 0).stroke({ width: Math.max(4, rb * 0.13), color: '#2a1210', cap: 'round' }); else { g.ellipse(0, 0, a, h).fill('#4a1518').stroke({ width: Math.max(3, rb * 0.1), color: '#1c0d0c' }); g.ellipse(0, h * 0.5, a * 0.6, h * 0.36).fill('#e0606a'); if (ab > 0.45) g.roundRect(-a * 0.62, -h * 0.86, a * 1.24, h * 0.3, h * 0.12).fill('#ffffff'); } } }
    return { alto: -o.dy, maos: [J.maoE, J.maoD].flatMap((m, k) => { const [x, y] = mover(m[0], m[1], pm[k], o); return [x - m[0], y - m[1]]; }) };
  } };
}
