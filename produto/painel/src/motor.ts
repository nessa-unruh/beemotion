// Única porta de entrada do motor no painel. Trocar a versão do motor não mexe nas telas.
import { CONTROLES_DA_CENA, CONTROLES_DO_ITEM, CONTROLES_DO_VIDEO, DESENHOS, desenhoDe, estiloDe, ESTILOS, FONTES, FORMATOS, imagensDaReceita, PALETAS, TEXTO_FORMAS, type Receita } from '@motor';
import type { Estilo, Paleta, Pedido } from './tipos';
import '../vendor/motor/motor.css';
export * from '@motor';

export const estilos = () => ESTILOS.map((e) => ({ v: e.id as Estilo, r: e.nome }));
/** Fontes do estilo primeiro; as demais continuam disponíveis. */
export const fontesDe = (e: Estilo) => { const padrao = estiloDe(e).fontes, peso = (k: string) => (k === padrao ? 0 : FONTES[k].estilo === e ? 1 : 2); return Object.entries(FONTES).map(([v, f]) => ({ v, r: f.nome })).sort((a, b) => peso(a.v) - peso(b.v)); };
export const paletasDe = (_e: Estilo): { r: string; cores: Paleta }[] => PALETAS.map((p) => ({ r: p.nome, cores: { papel: p.papel, tinta: p.tinta, destaque: p.destaque } }));
/** Os desenhos com imagem e, no fim, texto e formas. */
export const DESENHOS_TODOS = [...DESENHOS, TEXTO_FORMAS];
export const nomeDoEstilo = (id: string) => estiloDe(id).nome, nomeDoDesenho = (id: string) => desenhoDe(id).nome;
/** Letras pela cara delas, para a pessoa escolher olhando. */
export const GRUPOS_DE_FONTES: { r: string; de: string[] }[] = [{ r: 'Gordas e divertidas', de: ['titan-one', 'chango', 'gorditas', 'bagel-fat-one', 'fredoka', 'bangers'] }, { r: 'Fortes', de: ['big-shoulders', 'league-gothic', 'anybody', 'unbounded', 'bricolage-grotesque', 'bebas-neue', 'archivo-black'] }, { r: 'Modernas', de: ['space-grotesk', 'manrope'] }, { r: 'À mão e retrô', de: ['oleo-script', 'gochi-hand', 'limelight', 'caveat-brush', 'pacifico'] }, { r: 'Elegantes', de: ['gloock', 'young-serif', 'playfair-display', 'bodoni-moda'] }];
export const formatos = () => FORMATOS.map((f) => ({ v: f.id as string, r: f.nome }));
/** Nome de cada opção em português, tirado dos próprios controles do motor. */
export const NOMES: Record<string, string> = Object.assign({}, ...[...CONTROLES_DO_VIDEO, ...CONTROLES_DO_ITEM, ...CONTROLES_DA_CENA].map((k) => ('nomes' in k ? k.nomes : {})), { impacto: 'Impacto', corte: 'Corte', balao: 'Balão', papel: 'Papel' });
/** Imagens que a receita usa, em uma chave só, para saber se é preciso carregar de novo. */
export const arquivosDaReceita = (r: Receita) => imagensDaReceita(r).sort().join('|');
