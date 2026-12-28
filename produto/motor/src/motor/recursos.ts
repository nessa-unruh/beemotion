// Imagens e vozes de qualquer origem, preparadas para o motor.
import type { Receita } from '../nucleo/receita';
import { arquivosDeFonte, carregarFonteDe } from './fontes';
export const LADO = 1000;
/** Imagem já encaixada em 1000x1000. `chave` é a cor do fundo a remover; `limites` é a área ocupada, de 0 a 1. */
export type Imagem = { tela: HTMLCanvasElement; chave: [number, number, number] | null; limites: { x0: number; y0: number; x1: number; y1: number }; ausente?: boolean; /** luz mais escura e mais clara do objeto, de 0 a 1 */ niveis?: [number, number]; /** original, para recortar os quadros de uma folha */ fonte?: Fonte; bruto?: [number, number, number, number]; /** tem fundo removível ou transparente */ solta?: boolean };
type Fonte = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
export type Recursos = { imagens: Record<string, Imagem>; vozes: Record<string, [Float32Array, Float32Array]>; ausentes: string[] };

/** `caixa`: tamanho comum, em pixels do original, para todos os quadros de uma folha ficarem na mesma escala e com os pés na mesma linha. */
export function prepararImagem(img: Fonte, caixa?: [number, number]): Imagem {
  const W = (img as HTMLImageElement).naturalWidth || img.width, H = (img as HTMLImageElement).naturalHeight || img.height; if (!W || !H) throw new Error('Imagem vazia');
  const k = Math.min(1, 256 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), p = document.createElement('canvas'); p.width = w; p.height = h; const g = p.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
  // olha a borda para saber como é o fundo: transparente, verde liso ou nenhum dos dois
  const bd: number[][] = []; for (let x = 0; x < w; x++) for (const y of [0, 1, h - 2, h - 1]) if (y >= 0) bd.push([...d.slice((y * w + x) * 4, (y * w + x) * 4 + 4)]); for (let y = 0; y < h; y++) for (const x of [0, 1, w - 2, w - 1]) if (x >= 0) bd.push([...d.slice((y * w + x) * 4, (y * w + x) * 4 + 4)]);
  const vazias = bd.filter((c) => c[3] < 20).length / bd.length, verdes = bd.filter((c) => c[3] > 200 && c[1] - Math.max(c[0], c[2]) > 50); let chave: Imagem['chave'] = null;
  if (vazias < 0.5 && verdes.length / bd.length > 0.55) { const med = (i: number) => verdes.map((c) => c[i]).sort((a, b) => a - b)[verdes.length >> 1]; chave = [med(0), med(1), med(2)]; }
  const fundo = (i: number) => (chave ? (d[i + 1] - Math.max(d[i], d[i + 2])) / (chave[1] - Math.max(chave[0], chave[2])) > 0.6 : d[i + 3] < 24);
  let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!fundo((y * w + x) * 4)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = y0 = 0; x1 = w - 1; y1 = h - 1; }
  // aproxima o objeto, para que imagens com margens diferentes ocupem o mesmo espaço
  const bruto: [number, number, number, number] = [x0 / k, y0 / k, (x1 + 1) / k, (y1 + 1) / k]; if (caixa) { const cx = (x0 + x1 + 1) / 2, [bw, bh] = [caixa[0] * k, caixa[1] * k]; x0 = cx - bw / 2; x1 = x0 + bw - 1; y0 = y1 + 1 - bh; }
  const mg = 1.5 / k, ca = caixa ? -1e9 : 0, sx = Math.max(ca, x0 / k - mg), sy = Math.max(ca, y0 / k - mg), sw = Math.min(caixa ? 1e9 : W, (x1 + 1) / k + mg) - sx, sh = Math.min(caixa ? 1e9 : H, (y1 + 1) / k + mg) - sy, UTIL = LADO - 60, e = UTIL / Math.max(sw, sh), dw = sw * e, dh = sh * e, dx = (LADO - dw) / 2, dy = (LADO - dh) / 2;
  const R = Math.min(1.6, Math.max(1, Math.max(sw, sh) / UTIL)), tela = document.createElement('canvas'); tela.width = tela.height = Math.round(LADO * R); const q = tela.getContext('2d')!; q.scale(tela.width / LADO, tela.width / LADO); q.imageSmoothingQuality = 'high'; if (chave) { q.fillStyle = `rgb(${chave.join(',')})`; q.fillRect(0, 0, LADO, LADO); } if (caixa) q.drawImage(img, dx - sx * e, dy - sy * e, W * e, H * e); else q.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  // luz do objeto, para foto muito escura ou de uma cor só não virar mancha no tratamento
  const luz: number[] = []; for (let i = 0; i < w * h; i++) if (!fundo(i * 4)) { const [r, v, a] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]; luz.push((0.6 * (0.3 * r + 0.59 * v + 0.11 * a) + 0.4 * Math.max(r, v, a)) / 255); } luz.sort((a, b) => a - b); const nv = (q: number) => luz[Math.floor(luz.length * q)] ?? q; let lo = Math.min(0.25, nv(0.03)), hi = Math.max(0.55, nv(0.97)); if (hi - lo < 0.38) hi = lo + 0.38;
  return { tela, chave, fonte: img, bruto, solta: !!chave || vazias > 0.4, niveis: [lo, hi], limites: { x0: dx / LADO, y0: dy / LADO, x1: (dx + dw) / LADO, y1: (dy + dh) / LADO } };
}
/** Um quadro da folha de poses. A folha tem as poses em colunas e linhas, da esquerda para a direita. */
export function quadroDaFolha(im: Imagem, colunas: number, linhas: number): Imagem[] {
  if (!im.fonte) return Array.from({ length: colunas * linhas }, () => im); const W = (im.fonte as HTMLImageElement).naturalWidth || im.fonte.width, H = (im.fonte as HTMLImageElement).naturalHeight || im.fonte.height, w = Math.floor(W / colunas), h = Math.floor(H / linhas), cel: HTMLCanvasElement[] = [];
  for (let l = 0; l < linhas; l++) for (let c = 0; c < colunas; c++) { const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d')!.drawImage(im.fonte, c * w, l * h, w, h, 0, 0, w, h); cel.push(t); }
  const m = cel.map((t) => prepararImagem(t).bruto!), caixa: [number, number] = [Math.max(...m.map((b) => b[2] - b[0])), Math.max(...m.map((b) => b[3] - b[1]))];
  return cel.map((t) => ({ ...prepararImagem(t, caixa), fonte: undefined }));
}
/** Todas as imagens que o vídeo usa, inclusive as de personagem, produto e cenário que o estilo atual não mostra. */
export const imagensDaReceita = (r: Receita) => [...new Set([...r.personagens.flatMap((p) => [p.arquivo, ...p.poses.map((q) => q.arquivo)]), ...r.produto.camadas.map((c) => c.arquivo), ...r.cenas.flatMap((c) => [...(c.imagem ? [c.imagem.arquivo] : []), ...(c.cenario ? [c.cenario] : []), ...c.itens.flatMap((i) => (i.tipo === 'imagem' && i.arquivo ? [i.arquivo] : []))])])];
export function imagemAusente(nome: string): Imagem {
  const tela = document.createElement('canvas'); tela.width = tela.height = LADO; const g = tela.getContext('2d')!; g.fillStyle = 'rgba(128,128,128,.35)'; g.fillRect(100, 100, 800, 800); g.strokeStyle = '#fff'; g.lineWidth = 8; g.setLineDash([36, 24]); g.strokeRect(104, 104, 792, 792); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '600 60px sans-serif'; g.fillText('Falta a imagem', 500, 490); g.font = '400 42px sans-serif'; g.fillText(nome.split('/').pop()!, 500, 560, 740);
  return { tela, chave: null, limites: { x0: 0.1, y0: 0.1, x1: 0.9, y1: 0.9 }, ausente: true };
}
export async function decodificarVoz(bytes: ArrayBuffer): Promise<[Float32Array, Float32Array]> {
  const b = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes); return [b.getChannelData(0).slice(), b.getChannelData(Math.min(1, b.numberOfChannels - 1)).slice()];
}
/** `url` recebe o caminho dentro da pasta do vídeo. `anteriores` evita baixar de novo o que já está pronto. */
export async function carregarRecursos(r: Receita, url: (caminho: string) => string, anteriores?: Recursos): Promise<Recursos> {
  const rec: Recursos = { imagens: {}, vozes: {}, ausentes: [] }, ims = new Set(imagensDaReceita(r)), vzs = new Set([...(r.audio.arquivo ? [r.audio.arquivo] : []), ...r.cenas.flatMap((c) => (c.voz ? [c.voz.arquivo] : []))]);
  await Promise.all(arquivosDeFonte(r).map(async (a) => { try { const q = await fetch(url(a)); if (!q.ok) throw 0; await carregarFonteDe(a, await q.arrayBuffer()); } catch { rec.ausentes.push(a); } }));
  await Promise.all([...ims].map(async (a) => { const v = anteriores?.imagens[a]; if (v && !v.ausente) { rec.imagens[a] = v; return; } try { const q = await fetch(url(a)); if (!q.ok) throw 0; rec.imagens[a] = prepararImagem(await createImageBitmap(await q.blob())); } catch { rec.imagens[a] = imagemAusente(a); rec.ausentes.push(a); } }));
  await Promise.all([...vzs].map(async (a) => { if (anteriores?.vozes[a]) { rec.vozes[a] = anteriores.vozes[a]; return; } try { const q = await fetch(url(a)); if (!q.ok) throw 0; rec.vozes[a] = await decodificarVoz(await q.arrayBuffer()); } catch { rec.ausentes.push(a); } }));
  return rec;
}
