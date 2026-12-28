// Trilha e efeitos sintetizados por código, amostra a amostra. Mesma receita, mesmo som.
import type { Receita } from '../nucleo/receita';
import { eventos, linhaDoTempo, sorteio } from '../nucleo/tempo';
export const TAXA = 48000; const DP = Math.PI * 2;
export type Estereo = [Float32Array, Float32Array];
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const limiteUm = (x: number) => Math.max(0, Math.min(1, x));
export const novo = (n: number): Estereo => [new Float32Array(n), new Float32Array(n)];

function biquad(x: Float32Array, b: number[], a: number[]) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
/** Volume integrado, ITU-R BS.1770 (48 kHz), com as duas portas. */
export function lufs(s: Estereo) {
  const k = s.map((c) => biquad(biquad(c, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), [1, -2, 1], [-1.99004745483398, 0.99007225036621]));
  const bl = 19200, ps = 4800, e: number[] = []; for (let i = 0; i + bl <= k[0].length; i += ps) { let z = 0; for (const c of k) for (let j = i; j < i + bl; j++) z += c[j] * c[j]; e.push(z / bl); }
  const L = (z: number) => -0.691 + 10 * Math.log10(z || 1e-12), md = (v: number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1); const g1 = e.filter((z) => L(z) > -70), lim = L(md(g1)) - 10; return L(md(g1.filter((z) => L(z) > lim)));
}

const guardadas = new Map<string, Estereo>();
export function trilha(tipo: Receita['audio']['musica'], bpm: number, total: number, semente: number): Estereo {
  const chave = `${tipo}|${bpm}|${total}|${semente}`; const g = guardadas.get(chave); if (g) return g;
  const N = Math.ceil(total * TAXA), s = novo(N), eco = new Float32Array(N), rnd = sorteio(semente + 7), bt = 60 / bpm, batidas = Math.ceil(total / bt);
  const nota = (t: number, dur: number, fn: (x: number, i: number) => number, vol: number, pan = 0, envio = 0) => { const i0 = Math.round(t * TAXA), n = Math.min(N - i0, Math.round(dur * TAXA)), l = Math.cos((pan + 1) * Math.PI / 4) * vol, r = Math.sin((pan + 1) * Math.PI / 4) * vol; for (let i = 0; i < n; i++) { const v = fn(i / TAXA, i) * Math.min(1, (n - i) / 400); s[0][i0 + i] += v * l; s[1][i0 + i] += v * r; eco[i0 + i] += v * envio * vol; } };
  const baixo = (t: number, m: number, d: number) => { const f = hz(m); nota(t, d, (x) => { const e = Math.min(1, x * 180) * Math.exp(-x * 3.2); return (Math.sin(DP * f * x) + 0.45 * Math.sin(DP * 2 * f * x) * Math.exp(-x * 7) + 0.2 * Math.sin(DP * 3 * f * x) * Math.exp(-x * 13)) * e; }, 0.5); };
  const tecla = (t: number, m: number, d: number, v: number, pan: number) => { const f = hz(m), dt = 1 + (rnd() - 0.5) * 0.0016; nota(t, d, (x) => { const e = Math.min(1, x * 260) * Math.exp(-x * 2.3); return Math.sin(DP * f * dt * x + 1.5 * Math.exp(-x * 5) * Math.sin(DP * f * x) + 0.35 * Math.exp(-x * 24) * Math.sin(DP * 14 * f * x)) * e; }, v, pan, 0.5); };
  const bumbo = (t: number, v: number) => nota(t, 0.3, (x) => Math.sin(DP * (48 * x + 5.2 * (1 - Math.exp(-x * 34)))) * Math.exp(-x * 13), v);
  const chiado = (t: number, d: number, q: number, v: number, pan: number, envio = 0) => { let y = 0, u = 0; nota(t, d, (x) => { const w = rnd() * 2 - 1; y += 0.62 * (w - y); u = w - y; return u * Math.min(1, x * 900) * Math.exp(-x * q); }, v, pan, envio); };
  if (tipo === 'suingue') {
  // Dm9, G13, Cmaj9, A7(b13)
  const ac = [{ b: 38, v: [53, 57, 60, 64] }, { b: 43, v: [53, 57, 59, 64] }, { b: 36, v: [52, 55, 59, 62] }, { b: 45, v: [49, 55, 59, 65] }], and = [[0, 7, 10, 11], [0, 4, 7, -1], [0, 4, 7, 9], [0, -2, -5, -6]], sw = bt * 0.62;
  for (let b = 0; b < batidas; b++) { const c = Math.floor(b / 4) % 4, q = b % 4, t = b * bt, ini = b < 5, fim = b >= batidas - 2;
    if (fim && b > batidas - 2) break;
    if (fim) { baixo(t, 38, 1.6); [50, 57, 60, 64, 69].forEach((m, i) => tecla(t + i * 0.018, m, 1.8, 0.16, -0.4 + i * 0.2)); bumbo(t, 0.7); break; }
    baixo(t, ac[c].b + and[c][q] - (ac[c].b > 42 ? 12 : 0) + (ac[c].b < 38 ? 0 : 0), bt * 1.1);
    if (q === 0) ac[c].v.forEach((m, i) => tecla(t + i * 0.007, m, bt * 2.2, 0.115, -0.45 + i * 0.3)); if (q === 1) ac[c].v.forEach((m, i) => tecla(t + sw + i * 0.005, m + (i === 3 ? 0 : 0), bt * 1.1, 0.085, -0.45 + i * 0.3)); if (q === 3 && c % 2) tecla(t + sw, ac[c].v[3] + 5, bt, 0.1, 0.35);
    if (ini) nota(t, 0.05, (x) => (Math.sin(DP * (q % 2 ? 1900 : 2500) * x)) * Math.exp(-x * 130), 0.16, q % 2 ? 0.35 : -0.35, 0.3); // relógio
    else { if (q === 0 || q === 2) bumbo(t, q ? 0.5 : 0.75); if (q === 2 && b % 8 > 3) bumbo(t + sw, 0.4); if (q === 1 || q === 3) { chiado(t, 0.2, 21, 0.24, 0.05, 0.3); nota(t, 0.12, (x) => Math.sin(DP * 190 * x) * Math.exp(-x * 32), 0.22); } chiado(t, 0.07, 60, 0.1, 0.3); chiado(t + sw, 0.06, 75, 0.07, 0.3); }
  }
  } else {
    // Am9, Fmaj9, C, G: pulso é dançante, calma tem notas longas e nenhuma bateria
    const ac = [{ b: 33, v: [57, 60, 64, 71] }, { b: 29, v: [57, 60, 64, 67] }, { b: 36, v: [55, 60, 64, 67] }, { b: 31, v: [55, 59, 62, 69] }], calma = tipo === 'calma', bar = bt * 4;
    const almofada = (t: number, m: number, d: number, v: number, pan: number) => { const f = hz(m); nota(t, d, (x) => { const e = Math.min(1, x / 0.5) * Math.min(1, (d - x) / 0.6); return (Math.sin(DP * f * x) + 0.4 * Math.sin(DP * f * 2.003 * x) + 0.5 * Math.sin(DP * f * 0.997 * x)) * e; }, v, pan, 0.5); };
    const dedilha = (t: number, m: number, v: number, pan: number) => { const f = hz(m); nota(t, 0.5, (x) => { const e = Math.min(1, x * 500) * Math.exp(-x * (calma ? 5 : 11)); return (Math.sin(DP * f * x) + 0.45 * Math.sin(DP * 3 * f * x) * Math.exp(-x * 20)) * e; }, v, pan, 0.6); };
    for (let b = 0; b < batidas; b++) { const q = b % 4, c = ac[Math.floor(b / 4) % 4], t = b * bt, fim = b >= batidas - 1;
      if (q === 0) c.v.forEach((m, i) => almofada(t, m, Math.min(bar + 0.3, total - t), calma ? 0.09 : 0.05, -0.6 + i * 0.4));
      if (calma) { if (q === 0) baixo(t, c.b + 12, bt * 3.4); dedilha(t, c.v[(b * 3) % 4] + 12, 0.16, q % 2 ? 0.4 : -0.4); if (q % 2) dedilha(t + bt / 2, c.v[(b * 3 + 2) % 4] + 12, 0.1, 0); continue; }
      if (fim) { bumbo(t, 0.8); baixo(t, c.b + 12, bt); continue; }
      bumbo(t, 0.85); if (b >= 4) { chiado(t + bt / 2, 0.09, 42, 0.17, 0.2); if (q % 2) chiado(t, 0.22, 19, 0.28, 0, 0.35); }
      for (let k = 0; k < 4; k++) { const x = t + (k * bt) / 4; if (k) { const f = hz(c.b + 12 + (k === 3 ? 12 : 0)); nota(x, bt / 4, (y) => { let v = 0; for (let h = 1; h < 7; h++) v += Math.sin(DP * f * h * y) / h * Math.exp(-y * h * 5); return v * Math.min(1, y * 400) * Math.exp(-y * 6); }, 0.26); } if (b >= 2) dedilha(x, c.v[(b * 4 + k * 3) % 4] + (k === 2 ? 24 : 12), k % 2 ? 0.05 : 0.08, k % 2 ? 0.5 : -0.5); }
    }
  }
  // sala curta: quatro combs e um all-pass
  [[1557, 0.76, 0], [1617, 0.75, 1], [1831, 0.73, 0], [1999, 0.72, 1]].forEach(([d, fb, lado]) => { const c = new Float32Array(N); let lp = 0; for (let i = d; i < N; i++) { lp += 0.5 * (c[i - d] - lp); c[i] = eco[i - d] + lp * fb; s[lado][i] += c[i] * 0.11; } });
  const f = Math.min(N, TAXA * 0.35); for (let i = 0; i < f; i++) { const g = i / f; s[0][N - 1 - i] *= g; s[1][N - 1 - i] *= g; }
  const k = 10 ** ((-14 - lufs(s)) / 20); for (const c of s) for (let i = 0; i < N; i++) c[i] *= k; // referência: 100% = -14 LUFS
  if (guardadas.size > 6) guardadas.clear(); guardadas.set(chave, s); return s;
}

/** Trilha enviada pela pessoa: repete se for curta, some no fim e fica na mesma altura das trilhas prontas. */
export function trilhaPropria(m: Estereo, inicio: number, N: number): Estereo {
  const s = novo(N), i0 = Math.min(Math.round(inicio * TAXA), Math.max(0, m[0].length - TAXA)), n = m[0].length - i0, cruz = Math.min(4800, n >> 2), passo = n - cruz; if (n < 100) return s;
  for (let c = 0; c < 2; c++) for (let o = 0; o < N; o += passo) for (let i = 0; i < n && o + i < N; i++) s[c][o + i] += m[c][i0 + i] * (o && i < cruz ? i / cruz : 1) * (i > passo ? (n - i) / cruz : 1);
  const k = lufs(s), g = Number.isFinite(k) && k > -60 ? 10 ** ((-14 - k) / 20) : 1, f = Math.min(N, TAXA * 0.8); for (const c of s) for (let i = 0; i < N; i++) c[i] *= g * Math.min(1, (N - i) / f); return s;
}
export function efeitos(r: { semente: number }, N: number, lista: ReturnType<typeof eventos>): Estereo {
  const s = novo(N), rnd = sorteio(r.semente + 99); const por = (t: number, d: number, fn: (x: number) => number, vol: number, pan: (x: number) => number = () => 0) => { const i0 = Math.round(t * TAXA), n = Math.round(d * TAXA); for (let i = 0; i < n; i++) { const j = i0 + i; if (j < 0 || j >= N) continue; const x = i / TAXA, v = fn(x) * vol, p = (pan(x) + 1) * Math.PI / 4; s[0][j] += v * Math.cos(p); s[1][j] += v * Math.sin(p); } };
  for (const e of lista) {
    if (e.tipo === 'corte') por(e.t, 0.09, (x) => (Math.sin(DP * 140 * x) * 0.7 + (rnd() * 2 - 1) * 0.6) * Math.exp(-x * 60), 0.5 * e.forca);
    if (e.tipo === 'vento') { const d = e.dur! + 0.16; let a = 0, b = 0; por(e.t - 0.08, d, (x) => { const p = x / d, w = rnd() * 2 - 1, f = 0.03 + 0.3 * Math.sin(Math.PI * p) ** 2; a += f * (w - a); b += f * 0.35 * (a - b); return (a - b) * Math.sin(Math.PI * p) ** 2; }, 1.5 * e.forca, (x) => -0.6 + 1.2 * (x / d)); }
    if (e.tipo === 'impacto') por(e.t, 0.32, (x) => Math.sin(DP * (58 * x + 3.4 * (1 - Math.exp(-x * 40)))) * Math.exp(-x * 12) + (rnd() * 2 - 1) * 0.22 * Math.exp(-x * 90), 0.55 * e.forca);
    if (e.tipo === 'toque') por(e.t, 0.05, (x) => (Math.sin(DP * 1250 * x) * 0.5 + (rnd() * 2 - 1) * 0.5) * Math.exp(-x * 150), 0.24 * e.forca);
    if (e.tipo === 'estalo') por(e.t, 0.12, (x) => (rnd() * 2 - 1) * Math.exp(-x * 110) + Math.sin(DP * 2300 * x) * Math.exp(-x * 70) * 0.5, 0.5 * e.forca);
    if (e.tipo === 'papel') { let y = 0; por(e.t, 0.34, (x) => { const w = rnd() * 2 - 1; y += 0.55 * (w - y); return (w - y) * Math.sin(Math.PI * limiteUm(x / 0.34)) * (0.4 + 0.6 * Math.abs(Math.sin(x * 74))); }, 0.6 * e.forca, (x) => -0.4 + x * 2.4); }
    if (e.tipo === 'subida') { let y = 0; por(e.t, 0.9, (x) => { const p = x / 0.9, w = rnd() * 2 - 1; y += (0.02 + 0.5 * p * p) * (w - y); return (y * 1.3 + Math.sin(DP * (180 * x + 420 * x * x)) * 0.25) * p * p * Math.min(1, (0.9 - x) * 40); }, 0.6 * e.forca); }
    if (e.tipo === 'digital') por(e.t, 0.16, (x) => Math.sign(Math.sin(DP * (x < 0.07 ? 880 : 1320) * x)) * 0.35 * Math.exp(-x * 14) * Math.min(1, (0.16 - x) * 200), 0.45 * e.forca);
    if (e.tipo === 'gota') por(e.t, 0.2, (x) => Math.sin(DP * (420 * x + 1500 * x * x)) * Math.exp(-x * 20) * Math.min(1, x * 400), 0.7 * e.forca);
    if (e.tipo === 'sino') por(e.t, 1.5, (x) => [[1, 1, 3], [2.76, 0.55, 5], [5.4, 0.3, 9], [8.93, 0.16, 15]].reduce((v, [m, g, q]) => v + g * Math.sin(DP * 1318 * m * x) * Math.exp(-x * q), 0) * Math.min(1, x * 2000), 0.2, () => 0.2);
  }
  return s;
}

/** Limitador com antecipação de 3 ms. O teto deixa folga para o pico crescer na compressão AAC. */
function limitador(s: Estereo, teto: number) {
  const N = s[0].length, B = 48, nb = Math.ceil(N / B), g = new Float32Array(nb + 1).fill(1); for (let b = 0; b < nb; b++) { let p = 0; for (let i = b * B; i < Math.min(N, (b + 1) * B); i++) p = Math.max(p, Math.abs(s[0][i]), Math.abs(s[1][i])); g[b] = p > teto ? teto / p : 1; }
  const m = new Float32Array(nb + 1); for (let b = 0; b <= nb; b++) { let v = 1; for (let k = -1; k <= 4; k++) v = Math.min(v, g[Math.min(nb, Math.max(0, b + k))]); m[b] = v; } for (let b = 1; b <= nb; b++) m[b] = Math.min(m[b], m[b - 1] + 0.012); for (let b = nb - 1; b >= 0; b--) m[b] = Math.min(m[b], m[b + 1] + 0.3);
  for (let i = 0; i < N; i++) { const b = Math.floor(i / B), f = (i % B) / B, v = m[b] + (m[b + 1] - m[b]) * f; s[0][i] = Math.max(-teto, Math.min(teto, s[0][i] * v)); s[1][i] = Math.max(-teto, Math.min(teto, s[1][i] * v)); }
}
/** Falas nos seus lugares, niveladas em -13,3 LUFS, e a curva que abaixa a trilha enquanto alguém fala. */
type Falada = { cena: { voz: Receita['cenas'][number]['voz'] }; inicio: number; fim: number };
export function narracao(itens: Falada[], volume: number, vozes: Record<string, Estereo>, N: number) {
  const s = novo(N), baixa = new Float32Array(N).fill(1); let tem = false; const trechos: [number, number][] = [];
  for (const { cena: c, inicio, fim } of itens) { const v = c.voz && vozes[c.voz.arquivo]; if (!v) continue; tem = true; const o = Math.round((inicio + c.voz!.inicio) * TAXA), n = Math.min(v[0].length, N - o, Math.round((fim + 0.25) * TAXA) - o), nivel = lufs(v[0].length > 24000 ? v : [Float32Array.from({ length: 24000 }, (_, i) => v[0][i % v[0].length]), Float32Array.from({ length: 24000 }, (_, i) => v[1][i % v[1].length])]), k = Number.isFinite(nivel) && nivel > -60 ? 10 ** ((-13.3 - nivel) / 20) : 1; for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) s[q][o + i] += v[q][i] * k * Math.min(1, (n - i) / 960); trechos.push([o, o + n]); }
  if (tem && volume > 0) { const alvo = 1 - 0.68 * Math.min(1, volume); let g = 1, k = 0; for (let i = 0; i < N; i++) { while (k < trechos.length && i > trechos[k][1] + 4800) k++; const fala = k < trechos.length && i > trechos[k][0] - 5760; g += ((fala ? alvo : 1) - g) * (fala ? 0.0004 : 0.00006); baixa[i] = g; } }
  return { s, baixa, tem };
}
const ALVO = -14, TETO = 10 ** (-2.6 / 20), GANHO_MAXIMO = 9;
/** Leva a mistura pronta a -14 LUFS sem passar do teto de pico. O limitador tira volume, então o ganho é refeito até acertar. */
export function nivelar(mistura: Estereo) {
  let ganho = 0, s = mistura, nivel = lufs(mistura); if (!(nivel > -60)) return { s, nivel }; // silêncio
  for (let k = 0; k < 5; k++) { ganho = Math.min(GANHO_MAXIMO, ganho + ALVO - nivel); const g = 10 ** (ganho / 20); s = mistura.map((c) => c.map((v) => v * g)) as Estereo; limitador(s, TETO); nivel = lufs(s); if (Math.abs(nivel - ALVO) < 0.1 || (ganho === GANHO_MAXIMO && nivel < ALVO)) break; }
  return { s, nivel };
}
export function gerarSom(r: Receita, vozes: Record<string, Estereo> = {}) {
  const total = linhaDoTempo(r).total, N = Math.ceil(total * TAXA), propria = r.audio.arquivo ? vozes[r.audio.arquivo] : undefined, m = propria ? trilhaPropria(propria, r.audio.arquivoInicio, N) : trilha(r.audio.musica, r.audio.bpm, total, r.semente), e = efeitos(r, N, eventos(r)), s = novo(N), v = narracao(linhaDoTempo(r).itens, r.audio.voz, vozes, N);
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) s[c][i] = m[c][i] * r.audio.trilha * v.baixa[i] + e[c][i] * r.audio.efeitos * (0.4 + 0.6 * v.baixa[i]) + v.s[c][i] * r.audio.voz;
  const final = nivelar(s); let pico = 0; for (const c of final.s) for (const v of c) pico = Math.max(pico, Math.abs(v)); return { canais: final.s, lufs: final.nivel, picoDb: 20 * Math.log10(pico || 1e-9) };
}
export function paraBuffer(s: Estereo) { const b = new AudioBuffer({ length: s[0].length, numberOfChannels: 2, sampleRate: TAXA }); s.forEach((c, i) => b.copyToChannel(c as any, i)); return b; }
