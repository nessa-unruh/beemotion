import type { Receita } from '../nucleo/receita';
export declare const TAXA = 48000;
export type Estereo = [Float32Array, Float32Array];
/** Volume integrado, ITU-R BS.1770 (48 kHz), com as duas portas. */
export declare function lufs(s: Estereo): number;
export declare function gerarSom(r: Receita, vozes?: Record<string, Estereo>): {
    canais: Estereo;
    lufs: number;
    picoDb: number;
};
export declare function paraBuffer(s: Estereo): AudioBuffer;
