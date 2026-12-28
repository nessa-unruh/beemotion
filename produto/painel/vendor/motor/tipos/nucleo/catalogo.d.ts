export type Fonte = {
    familia: string;
    peso: number;
    italico?: boolean;
    altura: number;
    caixaAlta?: boolean;
};
export declare const FONTES: Record<string, {
    nome: string;
    estilo: string;
    titulo: Fonte;
    texto: Fonte;
}>;
export declare const PALETAS: readonly [{
    readonly id: 'brasa';
    readonly nome: 'Brasa';
    readonly papel: '#F2E6CF';
    readonly tinta: '#17120E';
    readonly destaque: '#E8481C';
}, {
    readonly id: 'cobalto';
    readonly nome: 'Cobalto';
    readonly papel: '#EEF0F4';
    readonly tinta: '#10131C';
    readonly destaque: '#2456E6';
}, {
    readonly id: 'mata';
    readonly nome: 'Mata';
    readonly papel: '#EFEBDD';
    readonly tinta: '#12201A';
    readonly destaque: '#1F8A54';
}, {
    readonly id: 'girassol';
    readonly nome: 'Girassol';
    readonly papel: '#FFF7E0';
    readonly tinta: '#1B1710';
    readonly destaque: '#F2B705';
}, {
    readonly id: 'framboesa';
    readonly nome: 'Framboesa';
    readonly papel: '#F7E9E6';
    readonly tinta: '#200E18';
    readonly destaque: '#D31C5B';
}, {
    readonly id: 'ameixa';
    readonly nome: 'Ameixa';
    readonly papel: '#EFE9F5';
    readonly tinta: '#1A1126';
    readonly destaque: '#7A3FF2';
}];
export declare const luminancia: (h: string) => number;
export declare const contraste: (a: string, b: string) => number;
