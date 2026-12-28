// Registro dos estilos. Estilo novo: um arquivo nesta pasta e uma linha aqui. O painel não muda.
import type { EstiloPronto, FichaDoEstilo, Opcoes } from './tipos';
import poster from './poster-editorial'; import tipografia from './tipografia-animada'; import colagem from './colagem-grafica';
import documentario from './documentario-25d'; import cena3d from './cena-3d.json'; import produto from './produto-camadas'; import cartoon from './cartoon-articulado'; import { DE_REFERENCIA } from './de-referencia'; import classica from './animacao-classica';
export { COMBINACOES } from './combinacao'; export * from './tipos'; export * from './desenhos';

export const ESTILOS: EstiloPronto[] = [poster, tipografia, colagem, produto, documentario, cartoon, classica, ...DE_REFERENCIA];
/** Todos, prontos primeiro. Os outros aparecem no painel como próximos. */
export const TODOS_OS_ESTILOS: FichaDoEstilo[] = [...ESTILOS, ...([cena3d] as FichaDoEstilo[])];
export const idDoEstilo = (id: string) => (id === 'colagem-papel' ? 'colagem-grafica' : id);
export const estiloDe = (id: string) => ESTILOS.find((e) => e.id === idDoEstilo(id)) ?? ESTILOS[0];
export const padroesDoEstilo = (id: string): Opcoes => Object.fromEntries(estiloDe(id).opcoes.map((o) => [o.id, o.padrao]));
/** Fica só com opção e valor que existem no estilo; o resto volta ao padrão. */
export const opcoesValidas = (id: string, o: Opcoes = {}): Opcoes => Object.fromEntries(estiloDe(id).opcoes.map((k) => [k.id, k.valores.some((v) => v.id === o[k.id]) ? o[k.id] : k.padrao]));
