import type { Contexto } from './tipos';
export declare const COMBINACOES: readonly [{
    readonly id: 'animacao-produto';
    readonly nome: 'Animação + produto';
    readonly como: 'O personagem encontra, toca e abre o produto dentro da história';
    readonly estilos: readonly ['animacao-classica', 'cartoon-articulado', 'massinha', 'cartoon-anos-40', 'desenho-tv-anos-60', 'ilustracao-vintage', 'retro-anos-30'];
    readonly pronto: true;
}, {
    readonly id: 'mascote-produto';
    readonly nome: 'Mascote + produto';
    readonly como: 'O mascote da marca apresenta o produto';
    readonly estilos: readonly ['mascote-apresentador'];
    readonly pronto: true;
}];
/** Como o personagem e o produto se encontram na cena. */
export declare const CONTATOS: readonly ['auto', 'sem', 'chega', 'ao-lado', 'abre', 'detalhe', 'em-cima'];
export declare function combinar(x: Contexto): void;
