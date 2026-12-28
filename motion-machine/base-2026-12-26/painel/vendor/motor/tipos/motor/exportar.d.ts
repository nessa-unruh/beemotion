import type { Recursos } from './recursos';
import type { Receita } from '../nucleo/receita';
export type Relatorio = {
    quadros: number;
    duracao: number;
    segundos: number;
    vezesTempoReal: number;
    bytes: number;
    aac: 'nativo' | 'reserva';
    memoriaMB: number | null;
    lufsMistura: number;
};
export declare function exportar(r: Receita, rec: Recursos, { aviso, sinal, fps: pedido }?: {
    aviso?: (p: number) => void;
    sinal?: AbortSignal;
    fps?: 30 | 60;
}): Promise<{
    blob: Blob;
    rel: Relatorio;
}>;
/** Reabre o MP4 pronto e compara com o motor: imagem quadro a quadro e atraso do som. */
export declare function conferir(blob: Blob, r: Receita, rec: Recursos, amostras?: number): Promise<{
    desvioCor: number[];
    psnrMin: number;
    psnrMedio: number;
    atrasoSomMs: number;
    video: string | null;
    audio: string | null;
}>;
