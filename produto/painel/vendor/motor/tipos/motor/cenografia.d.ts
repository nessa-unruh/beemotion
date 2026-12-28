import { Container, Texture } from 'pixi.js';
import type { Cena, Item } from '../nucleo/receita';
/** Põe a luz por cima do cenário e dos personagens, e por baixo do texto. */
export declare function iluminar(no: Container, bolha: Texture, d: Cena['iluminacao'], sem: number): (tl: number) => void;
/** Peças de cenário e de cartoon. Devolve verdadeiro quando desenhou. `mexe` recebe o tempo. */
export declare function desenharCenario(no: Container, tipo: Item['forma'], w: number, h: number, cor: string, sem: number): ((tl: number) => void) | null;
/** Deslocamento do caminho no instante: 0 é o lugar de repouso, 1 é o lugar aberto. */
export declare function andamento(k: Item['caminho'], tl: number, t0: number, dur: number, curva: (p: number) => number): {
    p: number;
    giro: number;
};
