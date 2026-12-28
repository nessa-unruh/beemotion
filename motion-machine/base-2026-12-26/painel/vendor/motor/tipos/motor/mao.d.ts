import { Container } from 'pixi.js';
export declare const ehMao: (tipo: string) => boolean;
/** Devolve a função que desenha o rabisco até a fração p. `volta` troca o tremor. */
export declare function rabiscoMao(no: Container, tipo: string, w: number, h: number, cor: string, sem: number, espessura?: number): (p: number, tremor: number) => void;
