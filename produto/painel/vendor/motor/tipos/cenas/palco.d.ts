import { tempoCenas, type VideoCenas } from '../nucleo/cenas';
import { type Estereo } from '../motor/som';
export type RecursosCenas = {
    imagens: Record<string, Blob>;
    sons: Record<string, Estereo>;
    fontes: Record<string, ArrayBuffer>;
    codigo: string;
    ausentes: string[];
};
export declare class ErroDeCena extends Error {
    cena: string | null;
    linha: number | null;
    constructor(m: string, cena: string | null, linha: number | null);
}
/** Traz tudo que o vídeo usa. `imagens`: todos os arquivos da pasta de imagens, porque quem escolhe é cenas.js. `mudaram` refaz só o que mudou. */
export declare function carregarCenas(v: VideoCenas, imagens: string[], url: (c: string) => string, antes?: RecursosCenas | null, mudaram?: string[]): Promise<RecursosCenas>;
/** Imagem com fundo verde liso sai recortada, com a borda limpa. As outras passam como estão. */
export declare function semVerde(b: Blob): Promise<ImageBitmap>;
export declare class PalcoVivo {
    video: VideoCenas;
    tl: ReturnType<typeof tempoCenas>;
    rec: RecursosCenas | null;
    avisos: string[];
    private w;
    private codigo;
    private tam;
    private n;
    private espera;
    private enviadas;
    private vozes;
    private fontes;
    private pronto;
    private falar;
    private cai;
    private abrir;
    /** Recebe vídeo e recursos. Só reabre o palco quando o código muda; só reenvia o que mudou. */
    definir(video: VideoCenas, rec: RecursosCenas): Promise<void>;
    private enviar;
    /** Quadro do instante t. `completo` liga o desfoque de movimento. */
    quadro(t: number, { escala, completo }?: {
        completo?: boolean | undefined;
        escala?: number | undefined;
    }): Promise<ImageBitmap>;
    nv12(t: number): Promise<Uint8Array>;
    fechar(): void;
    private ctx;
    private sw;
    private som;
    private chaveSom;
    private filaSom;
    tocador: {
        parar: () => void;
    } | null;
    private vez;
    private sonsEnviados;
    /** Refaz o som em segundo plano quando algo dele mudou. */
    prepararSom(): Promise<void>;
    /** Toca com o relógio do som. Quadro que não fica pronto a tempo é pulado, e o som não atrasa. */
    tocar(de: number, tela: HTMLCanvasElement, aoTempo: (t: number) => void, aoFim: (t: number) => void, escala?: number): Promise<void>;
    picos(n: number): Float32Array<ArrayBuffer>;
}
export type RelatorioCenas = {
    quadros: number;
    duracao: number;
    segundos: number;
    vezesTempoReal: number;
    bytes: number;
    aac: 'nativo' | 'reserva';
    lufsMistura: number;
    picoDb: number;
    avisos: string[];
};
export declare function exportarCenas(v: VideoCenas, rec: RecursosCenas, { aviso, sinal, fps }?: {
    aviso?: (p: number) => void;
    sinal?: AbortSignal;
    fps?: 30 | 60;
}): Promise<{
    blob: Blob;
    rel: RelatorioCenas;
}>;
