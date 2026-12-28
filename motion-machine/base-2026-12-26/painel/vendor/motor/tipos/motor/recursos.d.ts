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
    niveis?: [number, number];
};
export type Recursos = {
    imagens: Record<string, Imagem>;
    vozes: Record<string, [Float32Array, Float32Array]>;
    ausentes: string[];
};
type Fonte = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
export declare function prepararImagem(img: Fonte): Imagem;
export declare function imagemAusente(nome: string): Imagem;
export declare function decodificarVoz(bytes: ArrayBuffer): Promise<[Float32Array, Float32Array]>;
/** `url` recebe o caminho dentro da pasta do vídeo. `anteriores` evita baixar de novo o que já está pronto. */
export declare function carregarRecursos(r: Receita, url: (caminho: string) => string, anteriores?: Recursos): Promise<Recursos>;
export {};
