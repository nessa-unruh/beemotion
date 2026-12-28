import { useEffect } from 'react';
import { api } from '../api';
import { aoMudarArquivo, useVideo } from '../video';
import { ajustarCenas, aplicarAjustes, carregarCenas, ehCenas, PalcoVivo, carregarFontes, carregarRecursos, Motor } from '../motor';

/** O Claude pede quadros em revisao/pedido.json. Saem do mesmo motor, com as edições da pessoa, em revisao/1.jpg, 2.jpg... */
const jpg = (c: HTMLCanvasElement, q: number) => new Promise<Blob>((ok, ruim) => c.toBlob((b) => (b ? ok(b) : ruim(Error('O quadro não virou imagem'))), 'image/jpeg', q));
/** Tamanhos por formato, com folhas de até 1560 px de lado: miniatura (l x a, colunas x linhas), quadro de perto, quadro solto e recorte. */
const MEDIDAS = {
  '9:16': { mini: [216, 384, 6, 4], perto: [390, 693, 4, 2], solto: 540, recorte: 720, lado: [18, 32] },
  '4:5': { mini: [240, 300, 6, 4], perto: [390, 488, 4, 3], solto: 640, recorte: 800, lado: [21, 27] },
  '1:1': { mini: [256, 256, 6, 4], perto: [510, 510, 3, 3], solto: 720, recorte: 900, lado: [24, 24] },
  '16:9': { mini: [384, 216, 4, 6], perto: [768, 432, 2, 3], solto: 960, recorte: 1280, lado: [32, 18] },
} as const;
/** Quadros soltos em meio tamanho, ou folhas de 24 com o tempo em cada quadro. Erro de cenas.js vai para revisao/erro.json, com a linha. */
async function desenharCenas(id: string, p: Awaited<ReturnType<typeof api.abrir>>, tempos: number[], folha: boolean, recorte?: [number, number, number]) {
  const v = useVideo.getState(), r = ajustarCenas(p.video as any, p.ajustes), palco = new PalcoVivo();
  try {
    await palco.definir(r, await carregarCenas(r, p.imagens, (c) => api.url(id, c, c === 'cenas.js' ? String(Date.now()) : v.versao(c)))); const L = tempos.slice(0, folha ? 96 : 60), por = folha ? 24 : 1, M = MEDIDAS[r.formato.tipo], w = folha ? M.mini[0] : recorte ? M.recorte : M.solto, h = Math.round((w * r.formato.altura) / r.formato.largura), avisos = new Set<string>();
    for (let k = 0; k * por < L.length; k++) { const t = L.slice(k * por, (k + 1) * por), col = Math.min(M.mini[2], t.length), c = document.createElement('canvas'); c.width = col * w; c.height = Math.ceil(t.length / col) * h; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.font = '600 15px sans-serif'; let ant = '';
      for (let i = 0; i < t.length; i++) { const x = Math.max(0, Math.min(palco.tl.total - 0.001, t[i])), b = await palco.quadro(x, { escala: folha ? 0.4 : recorte ? 1 : 0.5 }), X = (i % col) * w, Y = Math.floor(i / col) * h; if (recorte) { const [x0, y0, l] = recorte; g.drawImage(b, x0, y0, l, (l * h) / w, X, Y, w, h); } else g.drawImage(b, X, Y, w, h); b.close(); palco.avisos.forEach((a) => avisos.add(a)); if (folha) { const cena = palco.tl.itens.findLast((q) => q.inicio <= x + 1e-6)!.cena.id, s = `${x.toFixed(2)} ${cena}`, l = g.measureText(s).width; g.fillStyle = '#000'; g.fillRect(X, Y, l + 10, 21); g.fillStyle = cena !== ant ? '#ffd400' : '#fff'; g.fillText(s, X + 5, Y + 16); ant = cena; } }
      await api.gravar(id, `revisao/${k + 1}.jpg`, await jpg(c, folha ? 0.82 : 0.86)); }
    if (avisos.size) await api.gravar(id, 'revisao/erro.json', { erro: [...avisos].join('. '), cena: null, linha: null });
  } catch (e) { const d = e as { message: string; cena?: string | null; linha?: number | null }; await api.gravar(id, 'revisao/erro.json', { erro: d.message, cena: d.cena ?? null, linha: d.linha ?? null }).catch(() => {}); } finally { palco.fechar(); }
}

// ---------- revisão do vídeo inteiro ----------
type PedidoDeRevisao = { tipo: 'revisao'; porSegundo: number; soMudou: boolean; imagens: string[]; em: string };
type Ponto = { chave: string; cena: string; t: number; img: ImageBitmap; as: Uint8ClampedArray };
const cinzas = (d: Uint8ClampedArray) => { const s = new Uint8ClampedArray(d.length / 4); for (let i = 0; i < s.length; i++) s[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; return s; };
const texto64 = (a: Uint8ClampedArray) => btoa(String.fromCharCode(...a));
/** Diferença média e diferença do ponto que mais mudou, para pegar também mudança pequena, como uma mão. */
const difere = (a: Uint8ClampedArray, b: ArrayLike<number>) => { let s = 0, m = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d; if (d > m) m = d; } return [s / a.length, m]; };
/** Vídeo inteiro em quadros seguidos, trocas bruscas a 30 por segundo, cenas de perto e imagens de origem. Na segunda rodada, só o que mudou e meio segundo em volta. */
async function desenharRevisao(id: string, p: Awaited<ReturnType<typeof api.abrir>>, q: PedidoDeRevisao) {
  const v = useVideo.getState(), r = ajustarCenas(p.video as any, p.ajustes), palco = new PalcoVivo(), { mini: [mL, mA, mC, mN], perto: [pL, pA, pC, pN] } = MEDIDAS[r.formato.tipo], LADO = MEDIDAS[r.formato.tipo].lado as readonly [number, number], folhas: { arquivo: string; tipo: string; cenas?: string[]; de?: number; ate?: number; imagens?: string[] }[] = [], pontos: Ponto[] = [];
  const etiqueta = (g: CanvasRenderingContext2D, s: string, X: number, Y: number, cor = '#fff') => { const l = g.measureText(s).width; g.fillStyle = '#000'; g.fillRect(X, Y, l + 10, 21); g.fillStyle = cor; g.fillText(s, X + 5, Y + 16); };
  /** Junta quadros em folhas de até 1560 px, o tamanho que o Claude lê sem reduzir. */
  const folhar = async (tipo: string, L: { img: CanvasImageSource; cena?: string; t?: number; nome?: string }[], col: number, lin: number, w: number, h: number) => {
    for (let k = 0; k * col * lin < L.length; k++) { const t = L.slice(k * col * lin, (k + 1) * col * lin), n = Math.min(col, t.length), c = document.createElement('canvas'); c.width = n * w; c.height = Math.ceil(t.length / n) * h; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.font = '600 15px sans-serif'; g.fillStyle = '#8a8f98'; g.fillRect(0, 0, c.width, c.height); let ant = '';
      t.forEach((x, i) => { const X = (i % n) * w, Y = Math.floor(i / n) * h, I = x.img as ImageBitmap, e = Math.min(w / I.width, h / I.height), a = I.width * e, b = I.height * e; g.drawImage(I, X + (w - a) / 2, Y + (h - b) / 2, a, b); etiqueta(g, x.nome ?? `${x.t!.toFixed(2)} ${x.cena}`, X, Y, x.cena && x.cena !== ant ? '#ffd400' : '#fff'); ant = x.cena ?? ''; });
      const arquivo = `${tipo}-${k + 1}.jpg`; await api.gravar(id, `revisao/${arquivo}`, await jpg(c, 0.84)); folhas.push({ arquivo, tipo, ...(t[0].cena ? { cenas: [...new Set(t.map((x) => x.cena!))], de: +t[0].t!.toFixed(2), ate: +t.at(-1)!.t!.toFixed(2) } : { imagens: t.map((x) => x.nome!) }) }); }
  };
  try {
    await palco.definir(r, await carregarCenas(r, p.imagens, (c) => api.url(id, c, c === 'cenas.js' ? String(Date.now()) : v.versao(c)))); const total = palco.tl.total, ps = Math.min(q.porSegundo, 900 / total), mini = document.createElement('canvas'); [mini.width, mini.height] = LADO; const m = mini.getContext('2d', { willReadFrequently: true })!;
    const quadro = async (t: number, w: number) => { const b = await palco.quadro(Math.max(0, Math.min(total - 0.001, t)), { escala: Math.min(1, (w * 1.6) / r.formato.largura) }), i = await createImageBitmap(b, { resizeWidth: w, resizeHeight: Math.round((w * r.formato.altura) / r.formato.largura), resizeQuality: 'high' }); b.close(); return i; };
    for (const it of palco.tl.itens) for (let k = 0, t = it.inicio; t < it.inicio + it.cena.duracao - 0.01 && t < total; t = it.inicio + ++k / ps) { const img = await quadro(t, mL); m.drawImage(img, 0, 0, ...LADO); pontos.push({ chave: `${it.cena.id}:${k}`, cena: it.cena.id, t, img, as: cinzas(m.getImageData(0, 0, ...LADO).data) }); }
    const antes = q.soMudou ? await api.lerJson<Record<string, string>>(id, 'revisao/assinadas.json').catch(() => null) : null, mudou = pontos.map((x) => { const a = antes?.[x.chave]; if (!a) return true; const s = atob(a), [me, mx] = difere(x.as, Uint8Array.from(s, (c) => c.charCodeAt(0))); return me > 0.6 || mx > 10; }), volta = Math.ceil(ps / 2);
    const vale = pontos.map((_, i) => mudou.slice(Math.max(0, i - volta), i + volta + 1).some(Boolean)), olhar = pontos.filter((_, i) => vale[i]), cenas = new Set(pontos.filter((_, i) => mudou[i]).map((x) => x.cena));
    // trocas: o quadro que muda muito mais do que os vizinhos, dentro da mesma cena
    const d = pontos.map((x, i) => (i && pontos[i - 1].cena === x.cena ? difere(x.as, pontos[i - 1].as)[0] : 0)), picos = d.map((x, i) => { const viz = d.slice(Math.max(0, i - 4), i + 5).filter((_, k) => k !== Math.min(4, i)).sort((a, b) => a - b), meio = viz[viz.length >> 1] ?? 0; return { i, x, f: x / (meio + 1.5) }; }).filter((x) => vale[x.i] && x.x > 3 && x.f > 1.8).sort((a, b) => b.f - a.f).slice(0, 12).sort((a, b) => a.i - b.i);
    await folhar('quadros', olhar, mC, mN, mL, mA);
    const tr: { img: ImageBitmap; cena: string; t: number }[] = []; for (const x of picos) for (let k = 0; k < 6; k++) { const t = pontos[x.i].t - 0.1 + (k - 1) / 30; tr.push({ img: await quadro(t, mL), cena: pontos[x.i].cena, t: Math.max(0, t) }); } await folhar('trocas', tr, mC, mN, mL, mA);
    // de perto: em cada cena, o começo da ação, o meio do gesto mais forte e o fim
    const pe: { img: ImageBitmap; cena: string; t: number }[] = []; for (const it of palco.tl.itens) if (cenas.has(it.cena.id)) { const dela = pontos.map((x, i) => ({ x, i })).filter((o) => o.x.cena === it.cena.id && o.i > 0), forte = dela.reduce((a, b) => (d[b.i] > d[a.i] ? b : a), dela[0]); for (const t of [...new Set([it.inicio + it.cena.duracao * 0.3, forte?.x.t ?? it.inicio, it.inicio + it.cena.duracao * 0.82].map((t) => +t.toFixed(2)))].sort((a, b) => a - b)) pe.push({ img: await quadro(t, pL), cena: it.cena.id, t }); } await folhar('perto', pe, pC, pN, pL, pA);
    const im: { img: ImageBitmap; nome: string }[] = []; for (const n of q.imagens) try { const b = await createImageBitmap(await (await fetch(api.url(id, `imagens/${n}`, v.versao(`imagens/${n}`)))).blob()), e = Math.min(1, 390 / b.width, 520 / b.height); im.push({ nome: n, img: await createImageBitmap(b, { resizeWidth: Math.max(1, Math.round(b.width * e)), resizeHeight: Math.max(1, Math.round(b.height * e)), resizeQuality: 'high' }) }); b.close(); } catch { /* a conferência já avisa de imagem ruim */ } await folhar('imagens', im, 4, 3, 390, 520);
    await api.gravar(id, 'revisao/assinaturas.json', Object.fromEntries(pontos.map((x) => [x.chave, texto64(x.as)])));
    await api.gravar(id, 'revisao/pronta.json', { em: q.em, quadros: olhar.length, segundos: +total.toFixed(2), cenas: palco.tl.itens.map((it) => ({ id: it.cena.id, de: +it.inicio.toFixed(2), ate: +(it.inicio + it.cena.duracao).toFixed(2), mudou: cenas.has(it.cena.id) })), folhas, trocas: picos.map((x) => ({ cena: pontos[x.i].cena, t: +pontos[x.i].t.toFixed(2) })) });
  } catch (e) { const d = e as { message: string; cena?: string | null; linha?: number | null }; await api.gravar(id, 'revisao/erro.json', { erro: d.message, cena: d.cena ?? null, linha: d.linha ?? null }).catch(() => {}); } finally { pontos.forEach((x) => x.img.close()); palco.fechar(); }
}
let indo = false, denovo = false;
async function desenharPedido() {
  if (indo) { denovo = true; return; } indo = true;
  try {
    const v = useVideo.getState(); if (!v.id) return; const id = v.id, { tempos, folha, recorte, ...q } = await api.lerJson<{ tempos: number[]; folha?: boolean; recorte?: [number, number, number]; tipo?: string }>(id, 'revisao/pedido.json'), p = await api.abrir(id); if (!p.video) return; if (q.tipo === 'revisao' && ehCenas(p.video)) return await desenharRevisao(id, p, q as unknown as PedidoDeRevisao); if (!Array.isArray(tempos)) return;
    if (ehCenas(p.video)) return await desenharCenas(id, p, tempos, !!folha, recorte);
    const r = aplicarAjustes(p.video, p.ajustes); await carregarFontes(); const rec = await carregarRecursos(r, (c) => api.url(id, c, v.versao(c))), tela = document.createElement('canvas'), m = await Motor.criar(tela, 0.5, rec);
    try { m.definirReceita(r); for (let i = 0; i < Math.min(tempos.length, 60); i++) { m.desenhar(Math.max(0, Math.min(m.tl.total - 0.001, tempos[i]))); const b = await new Promise<Blob | null>((ok) => tela.toBlob(ok, 'image/jpeg', 0.85)); if (b) await api.gravar(id, `revisao/${i + 1}.jpg`, b); } } finally { m.destruir(); }
  } catch (e) { console.error('Quadros da revisão:', e); } finally { indo = false; if (denovo) { denovo = false; desenharPedido(); } }
}
export function useQuadrosDaRevisao() { useEffect(() => aoMudarArquivo((c) => { if (c === 'revisao/pedido.json') desenharPedido(); }), []); }
