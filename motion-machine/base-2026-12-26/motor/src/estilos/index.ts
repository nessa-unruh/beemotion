// Registro dos estilos. Estilo novo: um arquivo nesta pasta e uma linha aqui. O painel não muda.
import type { EstiloPronto, FichaDoEstilo, Opcoes } from './tipos';
import poster from './poster-editorial'; import tipografia from './tipografia-animada'; import colagem from './colagem-grafica';
import explicativo from './explicativo-editorial.json'; import documentario from './documentario-25d.json'; import produto from './produto-camadas.json'; import mascote from './mascote-apresentador.json'; import narrativa from './narrativa-cinematografica.json'; import software from './apresentacao-software.json'; import flat from './flat-motion.json'; import cartoon from './cartoon-articulado.json'; import retro from './retro-anos-30.json'; import bonequinhos from './explicativo-bonequinhos.json'; import classica from './animacao-classica.json';
export * from './tipos'; export * from './desenhos';

export const ESTILOS: EstiloPronto[] = [poster, tipografia, colagem];
/** Os 14, prontos primeiro. Os outros aparecem no painel como próximos. */
export const TODOS_OS_ESTILOS: FichaDoEstilo[] = [...ESTILOS, ...([explicativo, documentario, produto, narrativa, mascote, bonequinhos, cartoon, retro, classica, software, flat] as FichaDoEstilo[])];
export const idDoEstilo = (id: string) => (id === 'colagem-papel' ? 'colagem-grafica' : id);
export const estiloDe = (id: string) => ESTILOS.find((e) => e.id === idDoEstilo(id)) ?? ESTILOS[0];
export const padroesDoEstilo = (id: string): Opcoes => Object.fromEntries(estiloDe(id).opcoes.map((o) => [o.id, o.padrao]));
/** Fica só com opção e valor que existem no estilo; o resto volta ao padrão. */
export const opcoesValidas = (id: string, o: Opcoes = {}): Opcoes => Object.fromEntries(estiloDe(id).opcoes.map((k) => [k.id, k.valores.some((v) => v.id === o[k.id]) ? o[k.id] : k.padrao]));
