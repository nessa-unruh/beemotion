// Recebe pedidos da página e devolve quadros prontos. Fica depois do palco e antes do código das cenas.
let alvo = null, soma = null, rsoma = null, escala = 1, flutua = false;
function preparar(esc) { if (alvo && esc === escala) return; escala = esc; alvo = tela(LARG * esc, ALT * esc); soma = null; g = alvo.getContext('2d', { alpha: false }); }
/** Desenha outra cena por baixo ou por cima: base de transição feita à mão. outra('c2', 1.4) desenha a cena c2 no instante 1,4. */
function outra(id, quando) { const s = [CENA, lt, DUR, K], c = VIDEO.cenas.find((x) => x.id === id); if (!c || !CENAS[id]) { AVISOS.add('A cena ' + id + ' não existe'); return; } CENA = c; lt = quando; DUR = c.duracao; g.save(); camera(); try { CENAS[id](); } finally { g.restore(); [CENA, lt, DUR, K] = s; } }
/** A cena que veio antes, parada no fim ou no instante pedido a partir do fim. */
function anterior(volta = 0) { const i = VIDEO.cenas.indexOf(CENA); if (i > 0) outra(VIDEO.cenas[i - 1].id, VIDEO.cenas[i - 1].duracao - 0.001 - volta); }
function pintar(cena_, x, abs) {
  CENA = cena_; lt = x; t = abs; DUR = cena_.duracao; g.setTransform(escala, 0, 0, escala, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0; g.setLineDash([]); g.imageSmoothingQuality = 'high'; g.fillStyle = cor('papel'); g.fillRect(0, 0, LARG, ALT); camera();
  const f = CENAS[cena_.id]; if (!f) throw new Error(`cenas.js não tem cena('${cena_.id}')`); g.save(); try { f(); } finally { for (let i = 0; i < 40; i++) g.restore(); }
}
function quadro(abs, completo) {
  const it = VIDEO.itens; let i = it.length - 1; while (i > 0 && abs < it[i].inicio - 1e-6) i--; const c = VIDEO.cenas[i], x = Math.max(0, abs - it[i].inicio), fps = VIDEO.formato.fps, b = completo ? c.desfoque.find(([de, ate]) => x >= de - 1e-6 && x < ate) : null, n = b ? b[2] : 1;
  if (n === 1) { pintar(c, x, abs); return; }
  if (!soma) { soma = tela(alvo.width, alvo.height); rsoma = soma.getContext('2d', { alpha: false, colorType: 'float16' }); flutua = rsoma.getContextAttributes?.().colorType === 'float16'; }
  let conta = null; if (!flutua) conta = new Uint32Array(alvo.width * alvo.height * 4);
  for (let k = 0; k < n; k++) { const d = k / n / fps; pintar(c, x + d, abs + d); if (flutua) { rsoma.globalAlpha = 1 / (k + 1); rsoma.drawImage(alvo, 0, 0); } else { const p = g.getImageData(0, 0, alvo.width, alvo.height).data; for (let q = 0; q < p.length; q++) conta[q] += p[q]; } }
  g.setTransform(1, 0, 0, 1, 0, 0); if (flutua) g.drawImage(soma, 0, 0); else { const d = new ImageData(alvo.width, alvo.height); for (let q = 0; q < conta.length; q++) d.data[q] = Math.round(conta[q] / n); g.putImageData(d, 0, 0); }
}
const falha = (e) => { const p = [...String(e?.stack || '').matchAll(/:(\d+):\d+/g)].map((x) => +x[1]); return { erro: String(e?.message || e), linha: p.length ? Math.max(...p) : null, cena: CENA?.id ?? null }; };
self.onmessage = async ({ data: d }) => {
  try {
    if (d.fontes) for (const f of d.fontes) { try { self.fonts.add(await new FontFace(f.familia, f.bytes, f.modo || {}).load()); } catch { AVISOS.add('A fonte ' + f.familia + ' não abriu'); } }
    if (d.imagens) { for (const [n, b] of Object.entries(d.imagens)) IMGS[n] = b; guardadas.clear(); }
    if (d.vozes) VOZES = d.vozes;
    if (d.video) { VIDEO = d.video; for (const k of guardadas.keys()) if (k.startsWith('t:')) guardadas.delete(k); }
    if (d.t == null) { self.postMessage({ n: d.n, ok: 1, cenas: Object.keys(CENAS) }); return; }
    preparar(d.escala || 1); quadro(d.t, d.completo); const avisos = [...AVISOS]; AVISOS.clear();
    if (d.nv12) { const q = g.getImageData(0, 0, alvo.width, alvo.height).data; const b = paraNV12(q, alvo.width, alvo.height); self.postMessage({ n: d.n, nv12: b, avisos }, [b.buffer]); }
    else { const b = alvo.transferToImageBitmap(); alvo = null; self.postMessage({ n: d.n, imagem: b, avisos }, [b]); }
  } catch (e) { self.postMessage({ n: d.n, ...falha(e) }); }
};
/** RGB para NV12 em BT.709 de faixa limitada, a mesma cor em qualquer aparelho. */
function paraNV12(p, w, h) { const o = new Uint8Array((w * h * 3) / 2); for (let i = 0, q = 0; i < w * h; i++, q += 4) o[i] = 16.5 + 0.182586 * p[q] + 0.614231 * p[q + 1] + 0.062007 * p[q + 2]; let u = w * h; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const a = (y * w + x) * 4, b = a + w * 4, R = (p[a] + p[a + 4] + p[b] + p[b + 4]) / 4, G = (p[a + 1] + p[a + 5] + p[b + 1] + p[b + 5]) / 4, B = (p[a + 2] + p[a + 6] + p[b + 2] + p[b + 6]) / 4; o[u++] = 128.5 - 0.100644 * R - 0.338572 * G + 0.439216 * B; o[u++] = 128.5 + 0.439216 * R - 0.398942 * G - 0.040274 * B; } return o; }
for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'navigator', 'setTimeout', 'setInterval', 'requestAnimationFrame']) try { Object.defineProperty(self, n, { value: undefined, configurable: false, writable: false }); } catch {}
