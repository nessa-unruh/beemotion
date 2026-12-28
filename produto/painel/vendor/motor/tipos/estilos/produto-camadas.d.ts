import { type Contexto } from './tipos';
declare const tudo: (x: Contexto) => void;
declare const _default: {
    id: string;
    nome: string;
    como: string;
    bom: string;
    grupo: string;
    pronto: true;
    clipe: true;
    fontes: string;
    trilha: "suingue";
    desenhoPadrao: string;
    desenhosRecomendados: string[];
    opcoes: import("./tipos").Opcao[];
    base: (x: Contexto) => void;
    regras: {
        movimento: typeof tudo;
        'quantidade-de-camadas': typeof tudo;
        etiquetas: typeof tudo;
        fundo: typeof tudo;
        detalhes: typeof tudo;
    };
};
export default _default;
