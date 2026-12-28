import type { Container } from 'pixi.js';
import type { Item, Parte } from '../nucleo/receita';
import type { Peca } from './motor';
export type Mov = Pick<Item['entrada'], 'tipo' | 'direcao' | 'duracao' | 'intensidade' | 'curva' | 'bezier'>;
/** Deslocamento do elemento quando falta `f` para chegar. `dist`: subir, queda e deslizar. */
export declare function entrada(m: Mov, f: number, dist: [number, number, number], lateral: 'esquerda' | 'direita', giro: number): {
    dx: number;
    dy: number;
    s: number;
    r: number;
    borrao: number;
};
/** Letra, palavra ou tira de papel entrando. */
export declare function movimentar(pc: Peca, tl: number, escala: number, m: Mov, curva: (p: number) => number, sem: number): void;
/** Posição de repouso, ênfase contínua, opacidade e saída do elemento inteiro. */
export declare function envolver(no: Container, b: {
    x: number;
    y: number;
    rot: number;
    esc: number;
    px: number;
    py: number;
}, o: Pick<Parte, 'opacidade' | 'enfase' | 'saida'>, t0: number, fim: number, temFim: boolean, tl: number, tg: number, bt: number, sem: number, centro?: [number, number]): void;
