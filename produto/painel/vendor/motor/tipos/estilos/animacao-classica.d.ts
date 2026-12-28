import { type Contexto } from './tipos';
declare function compor(x: Contexto): void;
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
        genero: typeof compor;
        personagens: typeof compor;
        cenario: typeof compor;
        planos: typeof compor;
        epoca: typeof compor;
    };
};
export default _default;
