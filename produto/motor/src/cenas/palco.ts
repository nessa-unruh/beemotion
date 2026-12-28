// A ponte entre a página e o palco: prévia, quadros e exportação usam exatamente o mesmo desenho.
import { Output, Mp4OutputFormat, BufferTarget, VideoSample, VideoSampleSource, AudioBufferSource, canEncodeAudio, canEncodeVideo } from 'mediabunny';
import biblioteca from './biblioteca.js?raw'; import articulado from './articulado.js?raw'; import regente from './regente.js?raw'; import SomSeparado from './som-worker?worker&inline';
import { arquivosDeCenas, tempoCenas, type VideoCenas } from '../nucleo/cenas'; import { FONTES } from '../nucleo/catalogo'; import { decodificarVoz } from '../motor/recursos'; import { paraBuffer, TAXA, type Estereo } from '../motor/som'; import { gerarSomCenas } from './som';
export type RecursosCenas = { imagens: Record<string, Blob>; sons: Record<string, Estereo>; fontes: Record<string, ArrayBuffer>; codigo: string; ausentes: string[] };
export class ErroDeCena extends Error { constructor(m: string, public cena: string | null, public linha: number | null) { super(m); } }
/** Traz tudo que o vídeo usa. `imagens`: todos os arquivos da pasta de imagens, porque quem escolhe é cenas.js. `mudaram` refaz só o que mudou. */
export async function carregarCenas(v: VideoCenas, imagens: string[], url: (c: string) => string, antes?: RecursosCenas | null, mudaram: string[] = []): Promise<RecursosCenas> {
  const r: RecursosCenas = { imagens: {}, sons: {}, fontes: {}, codigo: '', ausentes: [] }, velho = new Set(mudaram), pega = async (a: string) => { const q = await fetch(url(a)); if (!q.ok) throw new Error(a); return q; };
  const cada = (l: string[], onde: any, de: any, f: (a: string) => Promise<any>) => l.map(async (a) => { if (de?.[a] && !velho.has(a)) { onde[a] = de[a]; return; } try { onde[a] = await f(a); } catch { r.ausentes.push(a); } });
  const arqs = arquivosDeCenas(v), fonte = (a: string) => /\.(woff2?|ttf|otf)$/i.test(a);
  await Promise.all([pega('cenas.js').then(async (q) => { r.codigo = await q.text(); }, () => { r.ausentes.push('cenas.js'); }), ...cada(imagens, r.imagens, antes?.imagens, async (a) => (await pega(a)).blob()), ...cada(arqs.filter(fonte), r.fontes, antes?.fontes, async (a) => (await pega(a)).arrayBuffer()), ...cada(arqs.filter((a) => !fonte(a)), r.sons, antes?.sons, async (a) => decodificarVoz(await (await pega(a)).arrayBuffer()))]);
  return r;
}
const nomeDe = (a: string) => a.split('/').pop()!.replace(/\.\w+$/, '');
const doCatalogo = new Map<string, Promise<ArrayBuffer | null>>();
/** Os arquivos de fonte já estão em motor.css: acha o endereço e entrega os bytes ao palco. */
function bytesDaFonte(familia: string, peso: number, italico: boolean) {
  const k = `${familia}|${peso}|${italico}`; if (!doCatalogo.has(k)) doCatalogo.set(k, (async () => { for (const s of document.styleSheets) { let regras: CSSRuleList; try { regras = s.cssRules; } catch { continue; } for (const r of regras) if (r instanceof CSSFontFaceRule && r.style.getPropertyValue('font-family').replace(/["']/g, '') === familia && r.style.getPropertyValue('font-weight') === String(peso) && (r.style.getPropertyValue('font-style') === 'italic') === italico) { const u = /url\(["']?([^"')]+)/.exec(r.style.getPropertyValue('src'))?.[1]; if (!u) continue; if (u.startsWith('data:')) return Uint8Array.from(atob(u.split(',')[1]), (c) => c.charCodeAt(0)).buffer as ArrayBuffer; return (await fetch(new URL(u, s.href ?? location.href))).arrayBuffer(); } } return null; })()); return doCatalogo.get(k)!;
}
/** Abertura da boca: volume da voz em 60 medidas por segundo, de 0 a 1. */
function envelope(s: Estereo) { const taxa = 60, p = TAXA / taxa, n = Math.ceil(s[0].length / p), e = new Float32Array(n); let m = 0; for (let i = 0; i < n; i++) { let z = 0, q = 0; for (let j = Math.floor(i * p); j < Math.min(s[0].length, (i + 1.6) * p); j += 2) { z += s[0][j] ** 2; q++; } e[i] = Math.sqrt(z / (q || 1)); m = Math.max(m, e[i]); } for (let i = 0; i < n; i++) e[i] = Math.min(1, Math.max(0, e[i] / (m * 0.7 || 1) - 0.06)); return { env: e, taxa }; }

/** Imagem com fundo verde liso sai recortada, com a borda limpa. As outras passam como estão. */
export async function semVerde(b: Blob): Promise<ImageBitmap> {
  const i = await createImageBitmap(b), w = i.width, h = i.height, p = new OffscreenCanvas(40, 40), a = p.getContext('2d', { willReadFrequently: true })!; a.drawImage(i, 0, 0, 40, 40); const m = a.getImageData(0, 0, 40, 40).data, v: number[][] = []; for (let k = 0; k < 40; k++) for (const [x, y] of [[k, 0], [0, k], [39, k]]) { const o = (y * 40 + x) * 4; if (m[o + 3] > 200 && m[o + 1] - Math.max(m[o], m[o + 2]) > 60) v.push([m[o], m[o + 1], m[o + 2]]); } if (v.length < 70) return i;
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(i, 0, 0); i.close(); const d = g.getImageData(0, 0, w, h), q = d.data, ch = [0, 1, 2].map((k) => v.reduce((s, x) => s + x[k], 0) / v.length), f = ch[1] - Math.max(ch[0], ch[2]); for (let o = 0; o < q.length; o += 4) { const mx = Math.max(q[o], q[o + 2]), e = (q[o + 1] - mx) / f; if (e > 0.12) q[o + 3] *= Math.max(0, Math.min(1, 1 - (e - 0.12) / 0.5)); if (q[o + 1] > mx) q[o + 1] = mx; } g.putImageData(d, 0, 0); return createImageBitmap(c);
}
export class PalcoVivo {
  video!: VideoCenas; tl!: ReturnType<typeof tempoCenas>; rec: RecursosCenas | null = null; avisos: string[] = [];
  private w: Worker | null = null; private codigo = ''; private tam = ''; private n = 0; private espera = new Map<number, { ok: (d: any) => void; erro: (e: Error) => void }>(); private enviadas = new Map<string, Blob>(); private vozes = ''; private fontes = new Set<string>(); private pronto: Promise<any> = Promise.resolve();
  private falar(d: any, passa: Transferable[] = []): Promise<any> { const n = ++this.n; return new Promise((ok, erro) => { if (!this.w) return erro(new Error('O palco está fechado')); this.espera.set(n, { ok, erro }); this.w.postMessage({ ...d, n }, passa); }); }
  private cai(e: Error) { for (const p of this.espera.values()) p.erro(e); this.espera.clear(); }
  private abrir(codigo: string, largura: number, altura: number) {
    this.w?.terminate(); this.cai(new Error('O palco foi reaberto')); this.codigo = codigo; this.enviadas.clear(); this.vozes = ''; this.fontes.clear();
    // um arquivo só: palco, regente (que fecha a rede) e, por último, o código das cenas. O recuo devolve a linha certa do erro.
    const antes = `${biblioteca.replace('const LARG = 1080, ALT = 1920', `const LARG = ${largura}, ALT = ${altura}`)}\n${articulado}\n${regente}\n(() => { 'use strict';\n`, recuo = antes.split('\n').length - 1, linha = (n: number | null) => (n && n > recuo ? n - recuo : null), u = URL.createObjectURL(new Blob([`${antes}${codigo}\n})();\n//# sourceURL=cenas.js`], { type: 'text/javascript' }));
    this.w = new Worker(u); this.w.onmessage = ({ data }) => { const p = this.espera.get(data.n); this.espera.delete(data.n); if (data.erro) p?.erro(new ErroDeCena(data.erro, data.cena, linha(data.linha))); else p?.ok(data); };
    this.w.onerror = (e) => { e.preventDefault(); const er = new ErroDeCena((e.message || 'cenas.js não abriu').replace(/^Uncaught /, ''), null, linha(e.lineno)); this.cai(er); this.w?.terminate(); this.w = null; this.codigo = '\0'; };
  }
  /** Recebe vídeo e recursos. Só reabre o palco quando o código muda; só reenvia o que mudou. */
  definir(video: VideoCenas, rec: RecursosCenas) { this.video = video; this.tl = tempoCenas(video); this.rec = rec; const p = this.pronto.catch(() => {}).then(() => this.enviar(video, rec)); this.pronto = p; p.catch(() => {}); return p; }
  private async enviar(video: VideoCenas, rec: RecursosCenas) {
    if (!rec.codigo) throw new ErroDeCena('Falta cenas.js: o Claude ainda não desenhou as cenas', null, null); const { largura, altura } = video.formato, tam = `${largura}x${altura}`; if (rec.codigo !== this.codigo || tam !== this.tam || !this.w) { this.tam = tam; this.abrir(rec.codigo, largura, altura); }
    const imagens: Record<string, ImageBitmap> = {}, passa: Transferable[] = []; for (const [a, b] of Object.entries(rec.imagens)) { if (this.enviadas.get(a) === b) continue; try { const i = await semVerde(b); imagens[nomeDe(a)] = i; passa.push(i); } catch { rec.ausentes.push(a); } this.enviadas.set(a, b); }
    const par = FONTES[video.fontes], fontes: any[] = [], letras: any = {};
    for (const papel of ['titulo', 'texto'] as const) { const pr = video.fontesProprias[papel]; if (pr && rec.fontes[pr]) { const f = 'propria-' + nomeDe(pr); letras[papel] = { familia: f, peso: 400, italico: false }; if (!this.fontes.has(f)) { fontes.push({ familia: f, bytes: rec.fontes[pr] }); this.fontes.add(f); } } else { const f = par[papel], b = await bytesDaFonte(f.familia, f.peso, !!f.italico); letras[papel] = { familia: f.familia, peso: f.peso, italico: !!f.italico }; if (b && !this.fontes.has(f.familia + f.peso)) { fontes.push({ familia: f.familia, bytes: b, modo: { weight: String(f.peso), style: f.italico ? 'italic' : 'normal' } }); this.fontes.add(f.familia + f.peso); } } }
    const cv = JSON.stringify(video.cenas.map((c) => c.voz)); let vozes; if (cv !== this.vozes) { this.vozes = cv; vozes = Object.fromEntries(video.cenas.flatMap((c) => (c.voz && rec.sons[c.voz.arquivo] ? [[c.id, { ...envelope(rec.sons[c.voz.arquivo]), inicio: c.voz.inicio, palavras: c.voz.palavras }]] : []))); }
    await this.falar({ video: { ...video, letras, itens: tempoCenas(video).itens.map(({ inicio, fim }) => ({ inicio, fim })) }, fontes, imagens: passa.length ? imagens : undefined, vozes }, passa);
  }
  /** Quadro do instante t. `completo` liga o desfoque de movimento. */
  async quadro(t: number, { escala = 1, completo = true } = {}): Promise<ImageBitmap> { await this.pronto; const d = await this.falar({ t, escala, completo }); this.avisos = d.avisos; return d.imagem; }
  async nv12(t: number): Promise<Uint8Array> { await this.pronto; const d = await this.falar({ t, escala: 1, completo: true, nv12: true }); if (d.avisos.length) this.avisos = [...new Set([...this.avisos, ...d.avisos])]; return d.nv12; }
  fechar() { this.tocador?.parar(); this.w?.terminate(); this.w = null; this.codigo = ''; this.cai(new Error('O palco foi fechado')); this.sw?.terminate(); this.sw = null; this.ctx?.close(); this.ctx = null; }

  // ---------- tocar ----------
  private ctx: AudioContext | null = null; private sw: Worker | null = null; private som: AudioBuffer | null = null; private chaveSom = ''; private filaSom: Promise<void> = Promise.resolve(); tocador: { parar: () => void } | null = null; private vez = 0; private sonsEnviados: unknown = null;
  /** Refaz o som em segundo plano quando algo dele mudou. */
  prepararSom(): Promise<void> {
    const v = this.video, rec = this.rec!, chave = JSON.stringify([v.audio, v.semente, v.cenas.map((c) => [c.duracao, c.voz, c.trilha, c.sons])]) + Object.keys(rec.sons).join(); if (chave === this.chaveSom) return this.filaSom; this.chaveSom = chave; const n = ++this.vez;
    this.filaSom = new Promise<void>((ok, erro) => { if (!this.sw) { this.sw = new SomSeparado(); this.sonsEnviados = null; } const w = this.sw, f = (e: MessageEvent) => { if (e.data.n !== n) return; w.removeEventListener('message', f); if (e.data.erro) return erro(new Error(e.data.erro)); if (n === this.vez) this.som = paraBuffer(e.data.canais); ok(); }; w.addEventListener('message', f); w.postMessage({ n, video: v, novos: this.sonsEnviados === rec.sons ? undefined : rec.sons }); this.sonsEnviados = rec.sons; }); this.filaSom.catch(() => { this.chaveSom = ''; }); return this.filaSom;
  }
  /** Toca com o relógio do som. Quadro que não fica pronto a tempo é pulado, e o som não atrasa. */
  async tocar(de: number, tela: HTMLCanvasElement, aoTempo: (t: number) => void, aoFim: (t: number) => void, escala = 0.5) {
    this.tocador?.parar(); let vivo = true, agora = de, fonte: AudioBufferSourceNode | null = null; const parar = () => { if (!vivo) return; vivo = false; fonte?.stop(); this.tocador = null; aoFim(agora); }; this.tocador = { parar };
    try { this.ctx ??= new AudioContext({ sampleRate: TAXA }); await this.ctx.resume(); await this.prepararSom(); await this.pronto; if (!vivo) return; const c = this.ctx, g = tela.getContext('2d')!; fonte = c.createBufferSource(); fonte.buffer = this.som; fonte.connect(c.destination); const zero = c.currentTime + 0.04 - de; fonte.start(c.currentTime + 0.04, de);
      while (vivo) { agora = Math.max(de, c.currentTime - (c.outputLatency || 0) - zero); if (agora >= this.tl.total - 0.001) { agora = this.tl.total - 0.001; break; } const b = await this.quadro(agora, { escala, completo: false }); if (!vivo) { b.close(); return; } g.drawImage(b, 0, 0, tela.width, tela.height); b.close(); aoTempo(agora); await new Promise(requestAnimationFrame); }
    } catch (e) { parar(); throw e; } parar();
  }
  picos(n: number) { if (!this.som) return new Float32Array(0); const c = this.som.getChannelData(0), p = Math.max(1, Math.floor(c.length / n)); return Float32Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * p; j < (i + 1) * p; j += 4) m = Math.max(m, Math.abs(c[j] ?? 0)); return m; }); }
}
export type RelatorioCenas = { quadros: number; duracao: number; segundos: number; vezesTempoReal: number; bytes: number; aac: 'nativo' | 'reserva'; lufsMistura: number; picoDb: number; avisos: string[] };
export async function exportarCenas(v: VideoCenas, rec: RecursosCenas, { aviso = () => {}, sinal, fps }: { aviso?: (p: number) => void; sinal?: AbortSignal; fps?: 30 | 60 } = {}) {
  if (fps && fps !== v.formato.fps) v = { ...v, formato: { ...v.formato, fps } }; const ini = performance.now(), { largura: width, altura: height, fps: q } = v.formato, tl = tempoCenas(v);
  if (!('VideoEncoder' in window) || !(await canEncodeVideo('avc', { width, height, bitrate: 14e6 }))) throw new Error(`Este navegador não gera vídeo H.264 em ${width}x${height}. Use o Chrome ou o Edge atualizado no computador.`);
  let aac: RelatorioCenas['aac'] = 'nativo'; if (!(await canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: TAXA, bitrate: 192000 }))) { (await import('@mediabunny/aac-encoder')).registerAacEncoder(); aac = 'reserva'; }
  // dois ou mais palcos desenham ao mesmo tempo; a ordem é mantida na hora de gravar
  const nP = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)), palcos = Array.from({ length: nP }, () => new PalcoVivo()), saida = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  try {
    await Promise.all(palcos.map((p) => p.definir(v, rec))); const som = gerarSomCenas(v, rec.sons), vs = new VideoSampleSource({ codec: 'avc', bitrate: (tl.total > 60 ? 9e6 : 14e6) * (q > 30 ? 1.5 : 1), keyFrameInterval: 2, latencyMode: 'quality' }), as = new AudioBufferSource({ codec: 'aac', bitrate: 192000 });
    saida.addVideoTrack(vs, { frameRate: q }); saida.addAudioTrack(as); await saida.start(); await as.add(paraBuffer(som.canais)); as.close();
    const fila: Promise<Uint8Array>[] = []; let prox = 0; const pede = () => { const n = prox++, f = palcos[n % nP].nv12(n / q); f.catch(() => {}); fila.push(f); }; while (prox < Math.min(tl.quadros, nP * 2)) pede();
    for (let n = 0; n < tl.quadros; n++) { if (sinal?.aborted) { await saida.cancel(); throw new Error('Exportação cancelada.'); } const b = await fila.shift()!; if (prox < tl.quadros) pede(); const s = new VideoSample(b, { format: 'NV12', codedWidth: width, codedHeight: height, timestamp: n / q, duration: 1 / q, colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } }); await vs.add(s); s.close(); if (n % 5 === 0) aviso(n / tl.quadros); }
    vs.close(); await saida.finalize(); aviso(1); const blob = new Blob([saida.target.buffer!], { type: 'video/mp4' }), segundos = (performance.now() - ini) / 1000;
    return { blob, rel: { quadros: tl.quadros, duracao: tl.total, segundos, vezesTempoReal: tl.total / segundos, bytes: blob.size, aac, lufsMistura: som.lufs, picoDb: som.picoDb, avisos: [...new Set(palcos.flatMap((p) => p.avisos))] } as RelatorioCenas };
  } finally { palcos.forEach((p) => p.fechar()); }
}
