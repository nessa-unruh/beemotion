import { type Cena, type Item, type Receita } from './receita';
type Base = {
    id: string;
    grupo: string;
    rotulo: string;
    campo: string;
    rever?: 'entrada' | 'cena';
    visivel?: (c: Cena, r?: Receita, indice?: number) => boolean;
    soCena?: boolean;
};
export type Controle = Base & ({
    tipo: 'faixa';
    lim: readonly [number, number];
    passo: number;
    un?: string;
} | {
    tipo: 'opcoes';
    ops: readonly string[];
    nomes: Record<string, string>;
} | {
    tipo: 'texto';
    max: number;
} | {
    tipo: 'cor';
} | {
    tipo: 'corRef';
    auto: boolean;
    nenhum?: boolean;
} | {
    tipo: 'curva';
} | {
    tipo: 'fonte';
} | {
    tipo: 'liga';
} | {
    tipo: 'juntas';
} | {
    tipo: 'tempo';
    lim: readonly [number, number];
    passo: number;
    un: string;
});
/** Controle de item livre. `campo` é relativo ao item: grave em cenas.<cena>.itens.<item>.<campo>. */
type SemVisivel<T> = T extends unknown ? Omit<T, 'visivel'> : never;
export type ControleDoItem = SemVisivel<Controle> & {
    tipos: readonly Item['tipo'][];
    visivel?: (i: Item, c?: Cena, r?: Receita) => boolean;
};
export declare const CONTROLES_DA_CENA: Controle[];
type ParteId = 'texto' | 'imagem' | 'forma' | 'etiqueta';
/** Controles de uma parte da cena (texto, imagem, forma ou etiqueta), para mostrar quando ela está selecionada. */
export declare const controlesDaParte: (parte: ParteId) => Controle[];
export declare const CONTROLES_DO_ITEM: ControleDoItem[];
export declare const CONTROLES_DO_VIDEO: Controle[];
export {};
