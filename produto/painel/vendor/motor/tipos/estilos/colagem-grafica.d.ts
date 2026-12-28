import { type Contexto } from './tipos';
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
        visual: (x: Contexto, v: string) => void;
        composicao: (x: Contexto, v: string) => void;
        bordas: (x: Contexto, v: string) => void;
        rabiscos: (x: Contexto, v: string) => void;
        sombra: (x: Contexto, v: string) => void;
    };
};
export default _default;
