// Rotas da demonstração: ficam na memória, porque a página publicada não aceita endereço com barra.
import { useSyncExternalStore } from 'react';
import { lerRota } from '../src/rota';
export * from '../src/rota';
let atual = '#/'; const ouvintes = new Set<() => void>();
export const ir = (h: string) => { const v = /^#\/video\/(.+)$/.exec(h); atual = v ? `#/v/${v[1]}/${(window as any).demoEtapa(decodeURIComponent(v[1]))}` : h; scrollTo(0, 0); ouvintes.forEach((f) => f()); };
addEventListener('click', (e) => { const a = (e.target as Element).closest?.('a[href^="#/"]'); if (a) { e.preventDefault(); ir(a.getAttribute('href')!); } }, true);
export const useRota = () => lerRota(useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; }, () => atual));
