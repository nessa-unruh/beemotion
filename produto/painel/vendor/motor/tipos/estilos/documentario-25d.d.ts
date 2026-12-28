import { type Contexto } from './tipos';
declare function compor(x: Contexto): void;
declare const luz: (x: Contexto) => void;
declare const _default: {
    id: string;
    nome: string;
    como: string;
    bom: string;
    grupo: string;
    pronto: true;
    clipe: true;
    fontes: string;
    trilha: "calma";
    desenhoPadrao: string;
    desenhosRecomendados: string[];
    opcoes: import("./tipos").Opcao[];
    base: (x: Contexto) => void;
    regras: {
        clima: typeof luz;
        luz: typeof luz;
        camera: (x: Contexto, v: string) => void;
        elementos: typeof compor;
        profundidade: typeof compor;
    };
};
export default _default;
