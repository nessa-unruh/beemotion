import type { Opcao } from './tipos';
export type Tratamento = 'foto-grao' | 'halftone' | 'cor-chapada' | 'original' | 'duotone' | 'risografia' | 'gravura' | 'papel-camadas' | 'recortada' | 'rabisco';
export type Desenho = {
    id: string;
    nome: string;
    grupo: string;
    motor: boolean;
    tratamento: Tratamento;
    pedido: string;
};
export declare const DESENHOS: Desenho[];
export declare const TEXTO_FORMAS: Desenho;
export declare const idDoDesenho: (id: string) => string;
export declare const desenhoDe: (id: string) => Desenho;
/** Desenho em que as imagens precisam ser geradas. Tratamento do motor parte da foto colorida. */
export declare const baseDoDesenho: (id: string) => string;
/** Quantas imagens a troca de desenho refaz, com `base` sendo o desenho em que as prontas foram geradas. */
export declare const imagensARefazer: (base: string, para: string, prontas: number) => number;
export declare const TAMANHOS: Record<string, number>;
/** Ajustes do desenho, em "Mais opções". Os que refazem imagem entram no pedido de cada imagem. */
export declare function opcoesDoDesenho(id: string): Opcao[];
/** Texto de técnica que entra no pedido de cada imagem. */
export declare const pedidoDaImagem: (id: string, ajustes?: Record<string, string>) => string;
