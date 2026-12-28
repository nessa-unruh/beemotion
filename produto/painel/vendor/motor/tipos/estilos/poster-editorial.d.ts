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
        composicao: (x: Contexto, v: string) => void;
        zoom: (x: Contexto, v: string) => void;
        grao: (x: Contexto, v: string) => void;
        'cor-de-fundo': (x: Contexto, v: string) => void;
        troca: (x: Contexto, o: string) => void;
    };
};
export default _default;
