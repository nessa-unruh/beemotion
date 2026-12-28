export type Recorte = 'tira' | 'circulo' | 'quadrado' | 'arco' | 'fita';
/** Devolve a tela e a margem em volta do papel. */
export declare function papelRasgado(tipo: Recorte, w: number, h: number, cor: string, semente: number, fator?: number, borda?: 'rasgado' | 'tesoura' | 'limpo'): {
    tela: HTMLCanvasElement;
    margem: number;
    fator: number;
};
