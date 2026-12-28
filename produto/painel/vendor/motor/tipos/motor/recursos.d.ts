import type { Receita } from '../nucleo/receita';
export declare const LADO = 1000;
/** Imagem já encaixada em 1000x1000. `chave` é a cor do fundo a remover; `limites` é a área ocupada, de 0 a 1. */
export type Imagem = {
    tela: HTMLCanvasElement;
    chave: [number, number, number] | null;
    limites: {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
    };
    ausente?: boolean; /** luz mais escura e mais clara do objeto, de 0 a 1 */
    niveis?: [number, number]; /** original, para recortar os quadros de uma folha */
    fonte?: Fonte;
    bruto?: [number, number, number, number]; /** tem fundo removível ou transparente */
    solta?: boolean;
};
type Fonte = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
export type Recursos = {
    imagens: Record<string, Imagem>;
    vozes: Record<string, [Float32Array, Float32Array]>;
    ausentes: string[];
};
/** `caixa`: tamanho comum, em pixels do original, para todos os quadros de uma folha ficarem na mesma escala e com os pés na mesma linha. */
export declare function prepararImagem(img: Fonte, caixa?: [number, number]): Imagem;
/** Um quadro da folha de poses. A folha tem as poses em colunas e linhas, da esquerda para a direita. */
export declare function quadroDaFolha(im: Imagem, colunas: number, linhas: number): Imagem[];
/** Todas as imagens que o vídeo usa, inclusive as de personagem, produto e cenário que o estilo atual não mostra. */
export declare const imagensDaReceita: (r: Receita) => string[];
export declare function imagemAusente(nome: string): Imagem;
export declare function decodificarVoz(bytes: ArrayBuffer): Promise<[Float32Array, Float32Array]>;
/** `url` recebe o caminho dentro da pasta do vídeo. `anteriores` evita baixar de novo o que já está pronto. */
export declare function carregarRecursos(r: Receita, url: (caminho: string) => string, anteriores?: Recursos): Promise<Recursos>;
export {};
