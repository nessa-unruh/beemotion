import { api } from '../api';
import { marcarVersao, useVideo } from '../video';

/** Grava a imagem no nome e no formato que o roteiro espera. Reduz o que passa de 2048 px, porque o motor não usa mais que isso. */
export async function gravarImagem(id: string, caminho: string, f: File) {
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error('Use um arquivo PNG, JPG ou WebP.');
  const b = await createImageBitmap(f).catch(() => { throw new Error('O arquivo não abriu como imagem.'); });
  const e = Math.min(1, 2048 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * e); c.height = Math.round(b.height * e);
  c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); b.close();
  const tipo = /\.jpe?g$/i.test(caminho) ? 'image/jpeg' : /\.webp$/i.test(caminho) ? 'image/webp' : 'image/png';
  const saida = await new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('A imagem não pôde ser convertida.'))), tipo, 0.95));
  await api.gravar(id, caminho, saida); marcarVersao(caminho); await useVideo.getState().recarregar();
}
const EXT: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'm4a', 'audio/webm': 'webm', 'video/webm': 'webm' };
export async function gravarAudio(id: string, cena: string, f: Blob, nome = '') {
  const ext = EXT[f.type.split(';')[0]] ?? /\.(mp3|wav|m4a|webm)$/i.exec(nome)?.[1].toLowerCase(); if (!ext) throw new Error('Use um arquivo M4A, MP3 ou WAV.');
  const caminho = `audio/${cena}.${ext}`; await api.gravar(id, caminho, f); await api.gravacao(id, cena, caminho); marcarVersao(caminho); await useVideo.getState().recarregar();
}
