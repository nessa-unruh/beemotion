import type { Contexto } from './tipos';
/** Alterna de uma cena para a outra. Listas de tamanhos diferentes (3, 4, 5, 7) fazem a combinação de entrada, câmera, corte e composição não se repetir em vídeo de 30 s. */
export declare const roda: <T>(x: Contexto, l: readonly T[], salto?: number) => T;
export declare const legivelEm: (x: Contexto, fundo: string) => "papel" | "tinta";
export type ComoProduto = {
    cx: number;
    base: number;
    larg: number; /** quanto a pilha cresce quando abre */
    abre: number;
    mov: string;
    etiqueta: string;
    lado: 1 | -1;
    quantas: number;
    foco: boolean;
    sombra?: string;
    em?: number; /** a peça de baixo não sai do chão: o produto abre só para cima */
    noChao?: boolean; /** cai: chega inteiro, de cima. pronto: já estava na cena */
    entra?: 'cai' | 'pronto';
    fechaEm?: number;
    tamanhoDaEtiqueta?: number;
};
/** Largura e abertura da pilha para ela caber entre o título e a base, aberta ou fechada. */
export declare function caber(x: Contexto, quantas: number, larg: number, topo: number, pe: number, minimo?: number): {
    larg: number;
    abre: number;
    base: number;
};
/** Produto que monta e abre. As peças se apoiam pela altura real de cada imagem; etiqueta e fio andam presos à peça. */
export declare function porProduto(x: Contexto, p: ComoProduto): void;
export type ComoAtor = {
    chao: number;
    altura: number;
    quantos: number;
    exagero: number;
    traco?: number;
    acoes?: string[];
    xs?: number[];
    entra?: string; /** quem anda atravessa o quadro devagar, em vez de chegar e parar */
    passeia?: boolean;
    profundidade?: number;
};
/** Personagens apoiados no chão, com sombra. A ação vem do roteiro; sem ela, o estilo escolhe. */
export declare function porAtores(x: Contexto, p: ComoAtor): void;
/** Fundo da cena: a imagem de cenário, quando existe. Fica longe da câmera e aparece mais devagar. */
export declare function porCenario(x: Contexto, d?: {
    desfoque?: number;
    profundidade?: number;
}): boolean;
/** Cenário desenhado pelo motor, em três distâncias, quando não há imagem de fundo. */
export declare function paisagem(x: Contexto, lugar: string, chao: number): void;
/** Chão simples de cartoon: uma faixa de cor com a linha do horizonte. */
export declare function chaoLiso(x: Contexto, chao: number, cor: string): void;
/** Põe tudo na ordem certa: fundo, personagens e produto, texto, efeitos. */
export declare function arrumar(x: Contexto, d?: {
    textoAtras?: boolean;
}): void;
/** Soma um recurso de outro estilo por cima da cena pronta. */
export declare function juntar(x: Contexto, o: string): void;
