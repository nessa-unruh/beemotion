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
    trilha: "pulso";
    desenhoPadrao: string;
    desenhosRecomendados: string[];
    opcoes: import("./tipos").Opcao[];
    base: (x: Contexto) => void;
    regras: {
        entrada: (x: Contexto, o: string) => void;
        movimento: (x: Contexto, o: string) => void;
        fundo: (x: Contexto, v: string) => void;
        tamanho: (x: Contexto) => void;
        destaque: (x: Contexto, v: string) => void;
    };
    aoDesenhar: (x: Contexto) => void;
};
export default _default;
