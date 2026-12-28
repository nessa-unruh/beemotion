// O vídeo aberto: tudo que está na pasta, recarregado quando o Claude grava algo.
import { create } from 'zustand';
import { api } from './api';
import type { PastaVideo } from './tipos';

type S = { id: string | null; pasta: PastaVideo | null; erro: string; ligado: boolean; versoes: Record<string, string>; chegou: number; semInternet: null | { ate: number };
  abrir: (id: string) => Promise<void>; recarregar: () => Promise<void>; mexer: (p: Partial<PastaVideo>) => void; versao: (caminho: string) => string };
export const useVideo = create<S>((set, get) => ({
  id: null, pasta: null, erro: '', ligado: true, versoes: {}, chegou: 0, semInternet: null,
  async abrir(id) { if (get().id !== id) set({ id, pasta: null, erro: '', versoes: {}, chegou: Date.now() }); await get().recarregar(); },
  async recarregar() {
    const id = get().id; if (!id) return;
    try { const pasta = await api.abrir(id); if (get().id === id) set({ pasta, erro: '' }); } catch (e) { if (get().id === id) set({ erro: (e as Error).message }); }
  },
  mexer(p) { const a = get().pasta; if (a) set({ pasta: { ...a, ...p } }); },
  versao: (c) => get().versoes[c] ?? '0',
}));
export const marcarVersao = (caminho: string, rev = String(Date.now())) => useVideo.setState((s) => ({ versoes: { ...s.versoes, [caminho]: rev } }));

/** Quem tem algo por gravar se inscreve aqui: o aplicativo avisa antes de fechar a janela. */
const fechando = new Set<() => void>(); export const aoFecharApp = (f: () => void) => { fechando.add(f); };
type Ouvinte = (caminho: string) => void;
const ouvintes = new Set<Ouvinte>();
export const aoMudarArquivo = (f: Ouvinte) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
let espera = 0, caiu = false;
export const ligarEventos = (aoAbrir: (id: string | null) => void) => api.ouvir((m) => {
  if (m.video !== useVideo.getState().id) return;
  marcarVersao(m.caminho, m.rev); useVideo.setState({ chegou: Date.now() });
  clearTimeout(espera); espera = window.setTimeout(() => useVideo.getState().recarregar(), 120); // o Claude costuma gravar vários arquivos seguidos
  ouvintes.forEach((f) => f(m.caminho));
}, (ligado) => { useVideo.setState({ ligado }); if (ligado && caiu) useVideo.getState().recarregar(); caiu = !ligado; }, aoAbrir, { salvar: () => fechando.forEach((f) => f()), espera: (video, espera) => { if (video === useVideo.getState().id) useVideo.getState().mexer({ espera }); }, conexao: (c) => useVideo.setState({ semInternet: c.ok ? null : { ate: c.restam ? Date.now() + c.restam * 1000 : 0 } }) });
