import { useSyncExternalStore } from 'react';
export type Etapa = 'pedido' | 'roteiro' | 'imagens' | 'voz' | 'estudio';
export type Rota = { tela: 'inicio' } | { tela: 'novo' } | { tela: 'referencias' } | { tela: 'comecar'; passo: PassoDeInicio } | { tela: 'video'; id: string; etapa: Etapa | 'atual' };
export const PASSOS_DE_INICIO = ['inicio', 'claude', 'chatgpt', 'voz', 'video'] as const;
export type PassoDeInicio = (typeof PASSOS_DE_INICIO)[number];
export const paraPasso = (p: PassoDeInicio) => `#/comecar/${p}`;
const ETAPAS: Etapa[] = ['pedido', 'roteiro', 'imagens', 'voz', 'estudio'];
export function lerRota(h: string): Rota {
  const p = h.replace(/^#\/?/, '').split('/');
  if (p[0] === 'novo') return { tela: 'novo' };
  if (p[0] === 'referencias') return { tela: 'referencias' };
  if (p[0] === 'comecar') return { tela: 'comecar', passo: PASSOS_DE_INICIO.find((x) => x === p[1]) ?? 'inicio' };
  if (p[0] === 'v' && p[1]) return { tela: 'video', id: decodeURIComponent(p[1]), etapa: ETAPAS.includes(p[2] as Etapa) ? (p[2] as Etapa) : 'roteiro' };
  if (p[0] === 'video' && p[1]) return { tela: 'video', id: decodeURIComponent(p[1]), etapa: 'atual' }; // vindo do aplicativo: abre onde o vídeo está
  return { tela: 'inicio' };
}
export const paraVideo = (id: string, etapa: Etapa) => `#/v/${encodeURIComponent(id)}/${etapa}`;
export const ir = (h: string) => { location.hash = h; };
const assinar = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const useRota = () => lerRota(useSyncExternalStore(assinar, () => location.hash));
