import { Container } from 'pixi.js';
import { type Fonte } from '../nucleo/catalogo';
import { type AgendaItem } from '../nucleo/tempo';
import { type Mov } from './movimento';
import type { Motor } from './motor';
import type { Item } from '../nucleo/receita';
export type Cfg = {
    modo: Item['modo'];
    texto: string;
    fonte: Fonte;
    tamanho: number;
    largura: number;
    alinhar: Item['alinhar'];
    cor: string;
    forte: string;
    fundo: string | null;
    colagem: boolean;
    sem: number;
    corPapel: string | null;
    corNoPapel: string;
    atraso: number;
};
export declare function montarTexto(motor: Motor, no: Container, o: Cfg, ag: AgendaItem, mov: Mov): {
    cx: number;
    cy: number;
    w: number;
    h: number;
    atualizar: (tl: number) => void;
};
