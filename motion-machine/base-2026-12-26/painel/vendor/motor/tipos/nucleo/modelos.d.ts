import { type Item, type Receita } from './receita';
export declare const MODELOS_DE_CENA: readonly [{
    readonly id: 'padrao';
    readonly nome: 'Título em cima';
    readonly descricao: 'Texto no topo e imagem embaixo';
}, {
    readonly id: 'texto-embaixo';
    readonly nome: 'Título embaixo';
    readonly descricao: 'Imagem no alto e texto na parte de baixo';
}, {
    readonly id: 'imagem-grande';
    readonly nome: 'Imagem dominante';
    readonly descricao: 'Imagem enorme e texto curto por cima';
}, {
    readonly id: 'so-texto';
    readonly nome: 'Só texto';
    readonly descricao: 'Palavra gigante, sem imagem';
}, {
    readonly id: 'citacao';
    readonly nome: 'Citação';
    readonly descricao: 'Frase centralizada com aspas grandes';
}, {
    readonly id: 'lista';
    readonly nome: 'Lista';
    readonly descricao: 'Título e três itens que entram em sequência';
}, {
    readonly id: 'numero';
    readonly nome: 'Número';
    readonly descricao: 'Um número enorme com explicação';
}, {
    readonly id: 'comparar';
    readonly nome: 'Antes e depois';
    readonly descricao: 'Duas metades com rótulos';
}, {
    readonly id: 'legenda';
    readonly nome: 'Legenda falada';
    readonly descricao: 'Imagem no centro e a fala acompanhando a voz';
}, {
    readonly id: 'chamada';
    readonly nome: 'Chamada final';
    readonly descricao: 'Título e botão que pulsa';
}];
export type ModeloDeCena = (typeof MODELOS_DE_CENA)[number]['id'];
/** Devolve o que gravar em ajustes: `valores` por caminho e `novos` itens da cena. */
export declare function aplicarModelo(r: Receita, cenaId: string, modelo: ModeloDeCena): {
    valores: Record<string, unknown>;
    novos: Item[];
};
