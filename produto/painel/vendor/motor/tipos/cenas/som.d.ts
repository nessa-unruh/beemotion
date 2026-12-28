import { type VideoCenas } from '../nucleo/cenas';
import { type Estereo } from '../motor/som';
export declare function gerarSomCenas(v: VideoCenas, sons?: Record<string, Estereo>): {
    canais: Estereo;
    lufs: number;
    picoDb: number;
};
