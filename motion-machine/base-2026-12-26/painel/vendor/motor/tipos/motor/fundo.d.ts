import { Container, type Texture } from 'pixi.js';
import type { Cena } from '../nucleo/receita';
export declare function textura(no: Container, tipo: Cena['textura'], traco: string, claro: string, sem: number, cy: number): (tl: number) => void;
export declare function luzes(no: Container, bolha: Texture, forca: number, cores: string[], x: number, y: number): (tl: number) => void;
