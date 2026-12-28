/** Remove o fundo verde, aplica o tratamento e o contorno de recorte. Roda uma vez por mudança, não por quadro. */
export declare const tratamento: {
    vert: string;
    frag: string;
};
/** Junta as duas cenas na transição e aplica papel, vinheta e grão. Um passe por quadro. */
export declare const composicao: {
    vert: string;
    frag: string;
};
/** RGB para NV12, BT.709 em faixa limitada: o padrão que celulares e redes esperam. Quatro bytes por pixel RGBA. */
export declare const nv12: {
    vert: string;
    frag: string;
};
