// Mede uma referência: cortes, paleta, batidas por minuto e quadros. Só é carregado quando há o que medir.
import { ALL_FORMATS, AudioBufferSink, CanvasSink, Input, UrlSource } from 'mediabunny';

const MAX_S = 180, MAX_QUADROS = 12, POR_FOLHA = 24, MAX_FOLHAS = 4;
const hex = (c) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();
const mediana = (l) => { const o = [...l].sort((a, b) => a - b); return o.length ? o[o.length >> 1] : 0; };
const jpg = (c, q = 0.86) => new Promise((ok, ruim) => c.toBlob((b) => (b ? ok(b) : ruim(Error('quadro'))), 'image/jpeg', q));
const novo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** Paleta: agrupa as cores em 4 bits por canal, junta as vizinhas e devolve as que mais aparecem. */
export function paletaDe(conta, max = 6) {
  const l = [...conta.values()].map((v) => ({ n: v[0], c: [v[1] / v[0], v[2] / v[0], v[3] / v[0]] })).sort((a, b) => b.n - a.n), total = l.reduce((n, x) => n + x.n, 0), g = [];
  for (const x of l) { const p = g.find((y) => Math.hypot(...y.c.map((v, i) => v - x.c[i])) < 46); if (p) p.n += x.n; else g.push({ ...x }); }
  const vivo = (c) => (Math.max(...c) - Math.min(...c)) / 255; // cor forte em área pequena costuma ser o destaque
  return g.filter((x) => x.n / total > 0.004).sort((a, b) => b.n * (1 + 3 * vivo(b.c)) - a.n * (1 + 3 * vivo(a.c))).slice(0, max).map((x) => hex(x.c));
}
function somarCores(conta, d) { for (let i = 0; i < d.length; i += 4) { const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4), v = conta.get(k) ?? [0, 0, 0, 0]; v[0]++; v[1] += d[i]; v[2] += d[i + 1]; v[3] += d[i + 2]; conta.set(k, v); } }

/** Corte seco: um quadro muito diferente do anterior e muito acima do movimento ao redor. */
export function acharCortes(q) {
  const c = []; for (let i = 1; i < q.length; i++) { const perto = q.slice(Math.max(1, i - 12), i + 13).filter((x) => x !== q[i]).map((x) => x.d); if (q[i].d > 0.09 && q[i].d > 3.5 * mediana(perto) + 0.03 && (!c.length || q[i].t - c.at(-1) > 0.2) && q[i].t > 0.2) c.push(+q[i].t.toFixed(2)); }
  return c;
}

/** Batidas por minuto: repetição dos ataques do som, de 70 a 180. Sem repetição clara, devolve null. */
export function acharBpm(env, taxa) {
  const n = env.length; if (n < taxa * 6) return null; const at = new Float32Array(n); for (let i = 1; i < n; i++) at[i] = Math.max(0, Math.log1p(env[i] * 50) - Math.log1p(env[i - 1] * 50)); const m = at.reduce((a, b) => a + b, 0) / n; for (let i = 0; i < n; i++) at[i] -= m;
  const ac = (k) => { const a = Math.floor(k), f = k - a; let s = 0; for (let i = 0; i + a + 1 < n; i++) s += at[i] * (at[i + a] * (1 - f) + at[i + a + 1] * f); return s / (n - a); }, zero = ac(0) || 1; let melhor = { v: 0, b: 0 };
  for (let b = 70; b <= 180; b += 0.5) { const k = (60 / b) * taxa, v = ((ac(k) + ac(2 * k) + ac(4 * k)) / 3 / zero) * Math.exp(-0.5 * (Math.log2(b / 115) / 0.9) ** 2); if (v > melhor.v) melhor = { v, b }; }
  return melhor.v > 0.12 ? Math.round(melhor.b) : null;
}

async function som(trilha, fim) {
  if (!trilha || !(await trilha.canDecode())) return null; const taxa = 100, env = new Float32Array(Math.ceil(fim * taxa)), sink = new AudioBufferSink(trilha);
  for await (const { buffer, timestamp } of sink.buffers(0, fim)) { const d = buffer.getChannelData(0), p = buffer.sampleRate / taxa; for (let i = 0; i < d.length; i++) { const k = Math.floor(timestamp * taxa + i / p); if (k >= 0 && k < env.length) env[k] += (d[i] * d[i]) / p; } }
  const e = env.map(Math.sqrt); return { bpm: acharBpm(e, taxa), ...ataques(e, taxa) };
}
/** Onde o som bate e quanto há de som em cada segundo, de 0 a 100. O Claude não ouve: estes números são tudo que ele sabe do áudio. */
export function ataques(e, taxa) {
  const p = [...e].sort((a, b) => a - b)[Math.floor(e.length * 0.98)] || 1, l = []; for (let i = 6; i < e.length - 1; i++) { const antes = (e[i - 6] + e[i - 5] + e[i - 4]) / 3, x = (e[i] - antes) / p; if (x > 0.28 && e[i] >= e[i - 1] && e[i] >= e[i + 1]) { if (l.length && i - l.at(-1).i < 12) { if (x > l.at(-1).x) l[l.length - 1] = { i, x }; } else l.push({ i, x }); } }
  const volume = []; for (let i = 0; i < e.length; i += taxa) { const q = e.slice(i, i + taxa); volume.push(Math.round(Math.min(100, (100 * Math.sqrt(q.reduce((a, b) => a + b * b, 0) / q.length)) / p))); }
  return { ataques: l.sort((a, b) => b.x - a.x).slice(0, 80).map((x) => +(x.i / taxa).toFixed(2)).sort((a, b) => a - b), volume };
}
/** Momentos de movimento forte que não são corte: impacto, troca de pose, passagem rápida. */
export function acharImpactos(q, cortes) { const l = []; for (let i = 2; i < q.length - 2; i++) { const d = q[i].d; if (d < 0.02 || d < q[i - 1].d || d < q[i + 1].d || cortes.some((c) => Math.abs(c - q[i].t) < 0.1)) continue; const m = mediana(q.slice(Math.max(1, i - 20), i + 21).map((x) => x.d)); if (d > 2.2 * m + 0.008 && (!l.length || q[i].t - l.at(-1).t > 0.25)) l.push({ t: +q[i].t.toFixed(2), f: d }); } return l.sort((a, b) => b.f - a.f).slice(0, 40).map((x) => x.t).sort((a, b) => a - b); }

export async function medirVideo(url, guardar) {
  const e = new Input({ formats: ALL_FORMATS, source: new UrlSource(url) });
  try {
    const v = await e.getPrimaryVideoTrack().catch(() => { throw Error('Este arquivo não é um vídeo que o estúdio consiga ler. Use MP4, MOV ou WebM.'); }); if (!v) throw Error('Este arquivo não tem vídeo.'); if (!(await v.canDecode())) throw Error('Este computador não abre o formato deste vídeo. Converta para MP4 H.264.');
    const duracao = await e.computeDuration(), fim = Math.min(duracao, MAX_S), W = v.displayWidth, H = v.displayHeight, w = 48, h = Math.max(8, Math.round((48 * H) / W)), conta = new Map(), q = []; let ant = null, prox = 0;
    for await (const { canvas, timestamp } of new CanvasSink(v, { width: w, height: h, fit: 'fill', poolSize: 2 }).canvases(0, fim)) {
      const d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let s = 0; if (ant) for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - ant[i]) + Math.abs(d[i + 1] - ant[i + 1]) + Math.abs(d[i + 2] - ant[i + 2]);
      q.push({ t: timestamp, d: s / (w * h * 765) }); ant = d.slice(); if (timestamp >= prox) { somarCores(conta, d); prox = timestamp + 0.25; }
    }
    const cortes = acharCortes(q), pontos = [0, ...cortes, fim], cenas = pontos.slice(1).map((x, i) => ({ de: pontos[i], ate: x })).filter((c) => c.ate - c.de > 0.05);
    let tempos = cenas.length >= 4 ? cenas.map((c) => c.de + (c.ate - c.de) * 0.6) : [...Array(Math.min(MAX_QUADROS, Math.max(4, Math.round(fim / 2)))).keys()].map((i, _, l) => ((i + 0.5) / l.length) * fim); // poucas cenas: distribui no tempo
    if (tempos.length > MAX_QUADROS) tempos = [...Array(MAX_QUADROS).keys()].map((i) => tempos[Math.round((i * (tempos.length - 1)) / (MAX_QUADROS - 1))]);
    const gw = W >= H ? 960 : 540, gh = Math.round((gw * H) / W), quadros = [], imagens = []; let n = 0;
    for await (const r of new CanvasSink(v, { width: gw, height: gh, fit: 'fill' }).canvasesAtTimestamps(tempos)) { n++; if (!r) continue; await guardar(`quadros/${n}.jpg`, await jpg(r.canvas)); quadros.push({ arquivo: `quadros/${n}.jpg`, t: +tempos[n - 1].toFixed(2) }); imagens.push(r.canvas); }
    if (!imagens.length) throw Error('Não consegui ler os quadros deste vídeo.');
    await folha(imagens, quadros, guardar); const audio = await som(await e.getPrimaryAudioTrack(), fim).catch(() => null);
    // visão geral: o vídeo inteiro a dois quadros por segundo, ou menos quando ele é longo
    const passo = Math.max(0.5, fim / (POR_FOLHA * MAX_FOLHAS)), todos = []; for (let t = passo / 2; t < fim; t += passo) todos.push(+t.toFixed(2)); const geral = await tiras(v, todos, W, H, (n) => `geral-${n}.jpg`, guardar, cortes);
    return { duracao: +duracao.toFixed(2), analisado: +fim.toFixed(2), largura: W, altura: H, fps: +(q.length / Math.max(0.1, fim)).toFixed(2), cortes, duracaoMedia: +(fim / cenas.length).toFixed(2), paleta: paletaDe(conta), bpm: audio?.bpm ?? null, impactos: acharImpactos(q, cortes), som: audio && { ataques: audio.ataques, volumePorSegundo: audio.volume }, geral, intervalo: +passo.toFixed(2), quadros };
  } finally { e.dispose?.(); }
}
/** Quadros em ordem, em folhas de seis colunas, com o tempo em cada um. Moldura amarela: primeiro quadro depois de um corte. */
async function tiras(v, tempos, W, H, nome, guardar, cortes = [], w = W >= H ? 300 : 216) {
  const h = Math.round((w * H) / W), col = 6, folhas = []; let f = null, x = null, n = 0, ant = -1; const fechar = async () => { if (f) { const a = nome(folhas.length + 1); await guardar(a, await jpg(f, 0.8)); folhas.push(a); f = null; } };
  for await (const r of new CanvasSink(v, { width: w * 2, height: h * 2, fit: 'fill', poolSize: 2 }).canvasesAtTimestamps(tempos)) {
    const i = n % POR_FOLHA, t = tempos[n++]; if (!i) { await fechar(); f = novo(col * w, Math.ceil(Math.min(POR_FOLHA, tempos.length - n + 1) / col) * h); x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.font = '600 15px sans-serif'; } if (!r) continue;
    const X = (i % col) * w, Y = Math.floor(i / col) * h; x.drawImage(r.canvas, X, Y, w, h); const novoPlano = cortes.some((c) => c > ant && c <= t + 0.001); ant = t; if (novoPlano) { x.strokeStyle = '#ffd400'; x.lineWidth = 5; x.strokeRect(X + 3, Y + 3, w - 6, h - 6); } const s = t.toFixed(2), l = x.measureText(s).width; x.fillStyle = '#000'; x.fillRect(X, Y, l + 10, 21); x.fillStyle = novoPlano ? '#ffd400' : '#fff'; x.fillText(s, X + 5, Y + 16);
  } await fechar(); return folhas;
}
/** Quadros seguidos de um trecho, para estudar passagem, troca de pose e impacto. */
export async function medirTrecho(url, { de, ate, porSegundo }, guardar, cortes) {
  const e = new Input({ formats: ALL_FORMATS, source: new UrlSource(url) });
  try { const v = await e.getPrimaryVideoTrack(), fim = Math.min(ate, await e.computeDuration()), n = Math.min(POR_FOLHA * 2, Math.max(1, Math.round((fim - de) * porSegundo))), nome = `trechos/${de.toFixed(2)}-${ate.toFixed(2)}`; return await tiras(v, [...Array(n).keys()].map((i) => +(de + i / porSegundo).toFixed(3)), v.displayWidth, v.displayHeight, (k) => `${nome}-${k}.jpg`, guardar, cortes); } finally { e.dispose?.(); }
}
export async function medirImagem(url, guardar) {
  const b = await createImageBitmap(await (await fetch(url)).blob()), g = Math.min(1, 1080 / Math.max(b.width, b.height)), c = novo(Math.round(b.width * g), Math.round(b.height * g)), p = novo(96, Math.max(8, Math.round((96 * b.height) / b.width))), conta = new Map();
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const x = p.getContext('2d'); x.drawImage(b, 0, 0, p.width, p.height); somarCores(conta, x.getImageData(0, 0, p.width, p.height).data);
  const quadros = [{ arquivo: 'quadros/1.jpg', t: 0 }]; await guardar('quadros/1.jpg', await jpg(c)); await folha([c], quadros, guardar); return { largura: b.width, altura: b.height, cortes: [], paleta: paletaDe(conta), bpm: null, quadros };
}
/** Todos os quadros em uma imagem só, com o tempo de cada um: o Claude olha uma vez em vez de doze. */
async function folha(imgs, quadros, guardar) {
  const r = imgs[0].width / imgs[0].height, col = Math.min(imgs.length, r > 1 ? 3 : 4), lin = Math.ceil(imgs.length / col), w = imgs.length === 1 ? Math.min(720, imgs[0].width) : r > 1 ? 400 : 270, h = Math.round(w / r), f = novo(col * w, lin * h), x = f.getContext('2d'); x.font = '600 18px sans-serif';
  imgs.forEach((i, n) => { const X = (n % col) * w, Y = Math.floor(n / col) * h; x.drawImage(i, X, Y, w, h); if (imgs.length > 1) { const t = quadros[n].t + ' s', l = x.measureText(t).width; x.fillStyle = '#000'; x.fillRect(X, Y, l + 12, 26); x.fillStyle = '#fff'; x.fillText(t, X + 6, Y + 19); } }); await guardar('folha.jpg', await jpg(f, 0.8));
  const m = novo(w, h); m.getContext('2d').drawImage(imgs[Math.min(1, imgs.length - 1)], 0, 0, w, h); await guardar('miniatura.jpg', await jpg(m));
}

