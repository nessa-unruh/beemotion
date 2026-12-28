import type { EstiloPronto, FichaDoEstilo, Opcoes } from './tipos';
export { COMBINACOES } from './combinacao';
export * from './tipos';
export * from './desenhos';
export declare const ESTILOS: EstiloPronto[];
/** Todos, prontos primeiro. Os outros aparecem no painel como próximos. */
export declare const TODOS_OS_ESTILOS: FichaDoEstilo[];
export declare const idDoEstilo: (id: string) => string;
export declare const estiloDe: (id: string) => EstiloPronto;
export declare const padroesDoEstilo: (id: string) => Opcoes;
/** Fica só com opção e valor que existem no estilo; o resto volta ao padrão. */
export declare const opcoesValidas: (id: string, o?: Opcoes) => Opcoes;
