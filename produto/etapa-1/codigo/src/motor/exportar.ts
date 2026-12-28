// Exporta com o MESMO motor da prévia, em 1080x1920. Codificação no navegador (WebCodecs), sem servidor.
import { Output, Mp4OutputFormat, BufferTarget, VideoSample, VideoSampleSource, AudioBufferSource, canEncodeAudio, canEncodeVideo, Input, BlobSource, ALL_FORMATS, CanvasSink, AudioBufferSink } from 'mediabunny';
import { registerAacEncoder } from '@mediabunny/aac-encoder';
import { Motor } from './motor'; import type { Receita } from './receita'; import { gerarSom, paraBuffer, TAXA, type Estereo } from './som';

export type Relatorio = { quadros: number; duracao: number; segundos: number; vezesTempoReal: number; bytes: number; aac: 'nativo' | 'reserva'; memoriaMB: number | null; lufsMistura: number; };
export async function exportar(r: Receita, imagens: Record<string, any>, aviso: (p: number) => void = () => {}, cancelar?: AbortSignal) {
  const ini = performance.now(), { largura: width, altura: height, fps } = r.formato;
  if (!('VideoEncoder' in window) || !(await canEncodeVideo('avc', { width, height, bitrate: 12e6 }))) throw new Error('Este navegador não gera vídeo H.264 em 1080x1920. Use o Chrome ou o Edge atualizado no computador.');
  const audio = { codec: 'aac' as const, bitrate: 192000 }; let aac: Relatorio['aac'] = 'nativo';
  if (!(await canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: TAXA, bitrate: 192000 }))) { registerAacEncoder(); aac = 'reserva'; }
  const canvas = document.createElement('canvas'), motor = await Motor.criar(canvas, 1, imagens);
  const saida = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }); let mem = 0;
  try {
    motor.definirReceita(r); const som = gerarSom(r);
    const v = new VideoSampleSource({ codec: 'avc', bitrate: 12e6, keyFrameInterval: 2, latencyMode: 'quality' }), a = new AudioBufferSource(audio);
    saida.addVideoTrack(v, { frameRate: fps }); saida.addAudioTrack(a); await saida.start();
    await a.add(paraBuffer(som.canais)); a.close();
    for (let n = 0; n < motor.tl.quadros; n++) { if (cancelar?.aborted) { await saida.cancel(); throw new Error('Exportação cancelada.'); } const s = new VideoSample(motor.quadroNV12(n), { format: 'NV12', codedWidth: width, codedHeight: height, timestamp: n / fps, duration: 1 / fps, colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } }); await v.add(s); s.close(); if (n % 5 === 0) { aviso(n / motor.tl.quadros); mem = Math.max(mem, (performance as any).memory?.usedJSHeapSize ?? 0); await new Promise((ok) => setTimeout(ok)); } }
    v.close(); await saida.finalize(); aviso(1);
    const blob = new Blob([saida.target.buffer!], { type: 'video/mp4' }), segundos = (performance.now() - ini) / 1000;
    const rel: Relatorio = { quadros: motor.tl.quadros, duracao: motor.tl.total, segundos, vezesTempoReal: motor.tl.total / segundos, bytes: blob.size, aac, memoriaMB: mem ? mem / 1048576 : null, lufsMistura: som.lufs };
    return { blob, rel, som: som.canais };
  } finally { motor.destruir(); }
}

/** Reabre o MP4 pronto e compara com o motor: imagem quadro a quadro e atraso do som. */
export async function conferir(blob: Blob, r: Receita, imagens: Record<string, any>, som: Estereo, amostras = 12) {
  const inp = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS }), v = (await inp.getPrimaryVideoTrack())!, a = (await inp.getPrimaryAudioTrack())!;
  const cv = document.createElement('canvas'), motor = await Motor.criar(cv, 1, imagens); motor.definirReceita(r); const W = 270, H = 480; const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true })!; }; const g1 = mk(), g2 = mk();
  const sink = new CanvasSink(v), psnr: number[] = [], soma = [0, 0, 0];
  for (let i = 0; i < amostras; i++) { const n = Math.floor(((i + 0.5) / amostras) * motor.tl.quadros), q = await sink.getCanvas((n + 0.5) / r.formato.fps); if (!q) continue; motor.desenharQuadro(n); g1.drawImage(cv, 0, 0, W, H); g2.drawImage(q.canvas as any, 0, 0, W, H); const x = g1.getImageData(0, 0, W, H).data, y = g2.getImageData(0, 0, W, H).data; let e = 0; for (let k = 0; k < x.length; k++) if (k % 4 !== 3) { e += (x[k] - y[k]) ** 2; soma[k % 4] += y[k] - x[k]; } psnr.push(10 * Math.log10(65025 / Math.max(1e-6, e / (W * H * 3)))); }
  motor.destruir();
  // correlação entre o som enviado e o som lido do arquivo, em até 100 ms para cada lado
  const ds = new Float32Array(som[0].length); for await (const { buffer, timestamp } of new AudioBufferSink(a).buffers()) { const c = buffer.getChannelData(0), o = Math.round(timestamp * TAXA); for (let i = 0; i < c.length; i++) if (o + i >= 0 && o + i < ds.length) ds[o + i] = c[i]; }
  const de = Math.min(TAXA * 3, ds.length >> 2), n = Math.min(TAXA * 2, ds.length - de - 5000); let melhor = -Infinity, atraso = 0; const corr = (k: number, p: number) => { let s = 0; for (let i = 0; i < n; i += p) s += som[0][de + i] * ds[de + i + k]; return s; };
  for (let k = -4800; k <= 4800; k++) { const s = corr(k, 7); if (s > melhor) { melhor = s; atraso = k; } }
  const desvioCor = soma.map((s) => s / (psnr.length * W * H)); // diferença média por canal, de 0 a 255
  return { desvioCor, psnrMin: Math.min(...psnr), psnrMedio: psnr.reduce((x, y) => x + y, 0) / psnr.length, atrasoSomMs: (atraso / TAXA) * 1000, video: await v.getCodecParameterString(), audio: await a.getCodecParameterString() };
}
