import 'pixi.js/unsafe-eval';
import { Container, Sprite, Texture, RenderTexture, type WebGLRenderer } from 'pixi.js';
import { type Receita } from '../nucleo/receita';
import { linhaDoTempo } from '../nucleo/tempo';
import { type Recorte } from './papel';
import { type Recursos } from './recursos';
/** alvo: linha, destaque, etiqueta, imagem, forma ou o id do item livre. visivel diz se aparece no instante pedido. */
export type Caixa = {
    alvo: string;
    visivel: boolean;
    cena: string;
    x: number;
    y: number;
    largura: number;
    altura: number;
    rotacao: number;
};
export type Plano = {
    no: Container;
    k: number;
    env: Container;
    px: number;
    py: number;
    rot: number;
};
type Glifo = {
    nitido: Texture;
    medio: Texture;
    forte: Texture;
    larg: number;
};
export type Peca = {
    sombra?: Sprite;
    no: Container;
    camadas: Sprite[];
    giro?: number;
    k?: number;
    centro?: [number, number];
    x: number;
    y: number;
    t: number;
    fase: number;
};
export declare class Motor {
    render: WebGLRenderer;
    receita: Receita;
    tl: ReturnType<typeof linhaDoTempo>;
    private cenas;
    private glifos;
    private imagens;
    private papeis;
    private contador;
    sombraTexto: number;
    private acab;
    recursos: Recursos;
    versaoVozes: number;
    private quad;
    private quadImg;
    private rtA;
    private rtB;
    private final;
    private u;
    private bolha;
    private estrela;
    /** escala 1 = 1080x1920. A prévia usa escala menor, com a mesma geometria. */
    static criar(canvas: HTMLCanvasElement, escala: number, rec?: Recursos): Promise<Motor>;
    definirRecursos(rec: Recursos): void;
    /** Troca uma imagem sem recriar o motor. Sem imagem, mostra o espaço marcado. */
    definirImagem(nome: string, img: HTMLImageElement | ImageBitmap | HTMLCanvasElement | null): void;
    private trocar;
    /** O controle de fundo verde só deve aparecer quando a imagem tem fundo verde. */
    temFundoVerde(arquivo: string): boolean;
    /** Imagem já recortada, em quadro de 1000, e a área ocupada. O painel usa para marcar as juntas. */
    recorteDe(arquivo: string): {
        tela: HTMLCanvasElement;
        limites: {
            x0: number;
            y0: number;
            x1: number;
            y1: number;
        };
    } | null;
    private pegar;
    /** Quadros da folha de poses viram imagens próprias, com nome "arquivo#colunas x linhas:n". */
    private folha;
    papel(tipo: Recorte, w: number, h: number, cor: string, semente: number): Container<import("pixi.js").ContainerChild>;
    definirReceita(r: Receita): void;
    /** Monta a cena só quando ela vai aparecer: mexer em algo do vídeo inteiro refaz primeiro a cena que está na tela. */
    private obter;
    /** Deixa prontas as cenas a partir de um instante, para a reprodução não engasgar na primeira passagem. */
    preparar(de?: number): void;
    private limparTexturas;
    /** A mesma imagem tratada serve a várias cenas; só some quando a última cena que a usa é solta. */
    private soltar;
    glifo(txt: string, fonte: string, tam: number): Glifo;
    peca(txt: string, fonte: string, tam: number, x: number, base: number, cor: string, t: number, fase: number): Peca;
    /** Quebra em até 3 linhas e escolhe a que permite a letra maior dentro da largura e da altura. */
    emLinhas(ps: string[]): string[];
    private ajustar;
    /** Área que sobra depois do recorte da pessoa, de 0 a 1 na imagem de 1000x1000. */
    private area;
    /** Textura guardada por chave e repartida entre as cenas. */
    private guardar;
    /** `folga`: a imagem ocupa o meio e sobra espaço em volta, para o borrão não ser cortado na borda. */
    private borrado;
    private pronta;
    private emoldurar;
    /** Imagem tratada com sombra, já posta no contêiner. A textura é reaproveitada enquanto o tratamento não muda. */
    private figura;
    private lugares;
    /** Cor média da luz do cenário, para o recorte parecer que está nele. */
    private corDoLugar;
    /** Personagem: poses, folha quadro a quadro ou boneco articulado, com sombra no chão. */
    private ator;
    private tratar;
    /** Encaixe da pilha: quanto esta peça sobe ou desce para apoiar na de baixo, pela altura real de cada imagem. */
    private empilhar;
    private montar;
    quadroDe(t: number): number;
    desenhar(t: number): void;
    /** Quadro em NV12 pronto para o codificador. Só em escala 1. A conversão é nossa para a cor não depender do navegador. */
    private y?;
    quadroNV12(n: number): Uint8Array;
    desenharQuadro(n: number, alvo?: RenderTexture): void;
    /** Caixas dos elementos no instante t, da frente para o fundo, em repouso e já com a câmera aplicada. */
    caixas(t: number): Caixa[];
    /** Espera a placa terminar, para a medição de tempo ser real. */
    terminar(): void;
    destruir(): void;
}
export {};
