import type { Receita } from '../nucleo/receita';
import { eventos } from '../nucleo/tempo';
export declare const TAXA = 48000;
export type Estereo = [Float32Array, Float32Array];
export declare const novo: (n: number) => Estereo;
/** Volume integrado, ITU-R BS.1770 (48 kHz), com as duas portas. */
export declare function lufs(s: Estereo): number;
export declare function trilha(tipo: Receita['audio']['musica'], bpm: number, total: number, semente: number): Estereo;
/** Trilha enviada pela pessoa: repete se for curta, some no fim e fica na mesma altura das trilhas prontas. */
export declare function trilhaPropria(m: Estereo, inicio: number, N: number): Estereo;
export declare function efeitos(r: {
    semente: number;
}, N: number, lista: ReturnType<typeof eventos>): Estereo;
/** Falas nos seus lugares, niveladas em -13,3 LUFS, e a curva que abaixa a trilha enquanto alguém fala. */
type Falada = {
    cena: {
        voz: Receita['cenas'][number]['voz'];
    };
    inicio: number;
    fim: number;
};
export declare function narracao(itens: Falada[], volume: number, vozes: Record<string, Estereo>, N: number): {
    s: Estereo;
    baixa: Float32Array<ArrayBuffer>;
    tem: boolean;
};
/** Leva a mistura pronta a -14 LUFS sem passar do teto de pico. O limitador tira volume, então o ganho é refeito até acertar. */
export declare function nivelar(mistura: Estereo): {
    s: Estereo;
    nivel: number;
};
export declare function gerarSom(r: Receita, vozes?: Record<string, Estereo>): {
    canais: Estereo;
    lufs: number;
    picoDb: number;
};
export declare function paraBuffer(s: Estereo): AudioBuffer;
export {};
