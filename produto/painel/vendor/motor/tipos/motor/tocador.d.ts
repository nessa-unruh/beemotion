import type { Motor } from './motor';
export declare class Tocador {
    private motor;
    private ao;
    tocando: boolean;
    t: number;
    private ctx;
    private fonte;
    private som;
    private zero;
    private ate;
    private chave;
    private pedido;
    private n;
    private fila;
    private id;
    constructor(motor: Motor, ao?: {
        aoQuadro?: (t: number) => void;
        aoParar?: (t: number) => void;
        aoSom?: () => void;
    });
    /** Chamar depois de mudar receita ou recursos. Refaz o som em segundo plano, só se algo dele mudou, e avisa por `aoSom`. */
    atualizar(): Promise<void>;
    private ligar;
    private agora;
    tocar(de?: number, ate?: number): Promise<void>;
    private quadro;
    parar(): void;
    irPara(t: number): void;
    /** Forma de onda do último som pronto. Vazia até o primeiro `aoSom`. */
    picos(n: number): Float32Array<ArrayBuffer>;
    destruir(): void;
}
