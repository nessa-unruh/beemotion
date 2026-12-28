import { type Contexto } from './tipos';
declare function compor(x: Contexto): void;
declare function efeitos(x: Contexto): void;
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
        exagero: typeof compor;
        personagens: typeof compor;
        cenario: typeof compor;
        expressoes: typeof compor;
        efeitos: typeof efeitos;
    };
};
export default _default;
