// Exemplos completos dos estilos com personagem, produto e profundidade. Temas próprios deste projeto.
import dados from './historias.json'; import pontos from './pontos.json';
import type { Desenho, Estilo, Pedido, Roteiro } from '../tipos';
const arquivos = import.meta.glob<string>('./cenas/*.webp', { eager: true, import: 'default', query: '?url' }), outras = import.meta.glob<string>('./estatua.webp', { eager: true, import: 'default', query: '?url' });
type Historia = { estilo: Estilo; paleta: string; desenho?: Desenho; combinacao?: Pedido['combinacao']; opcoes?: Record<string, string>; nomes: Record<string, string>; pontos?: Record<string, string>; roteiro: Omit<Roteiro, 'versao' | 'revisao'> };
export const HISTORIAS = dados as unknown as Record<'hamburguer' | 'templo' | 'atraso' | 'raposa' | 'caixa' | 'lanche', Historia>;
export type NomeHistoria = keyof typeof HISTORIAS;
export const roteiroDaHistoria = (n: NomeHistoria): Roteiro => ({ versao: 1, revisao: 1, ...structuredClone(HISTORIAS[n].roteiro) });
/** Juntas de cada personagem, como o Claude grava em pontos.json. */
export const pontosDaHistoria = (n: NomeHistoria) => Object.fromEntries(Object.entries(HISTORIAS[n].pontos ?? {}).map(([k, v]) => [k, (pontos as Record<string, unknown>)[v]]));
export const imagemDaHistoria = (n: NomeHistoria, id: string) => { const a = HISTORIAS[n].nomes[id]; return arquivos[`./cenas/${a}.webp`] ?? outras[`./${a}.webp`] ?? ''; };
export const imagensDaHistoria = (n: NomeHistoria) => Object.fromEntries(Object.keys(HISTORIAS[n].nomes).map((id) => [`imagens/${id}.png`, imagemDaHistoria(n, id)]));
/** Exemplo que mostra cada estilo na criação. */
export const historiaDe = (p: Pick<Pedido, 'estilo' | 'combinacao'>) => p.combinacao ? (p.estilo === 'cartoon-articulado' ? 'lanche' : 'caixa') as NomeHistoria : ({ 'produto-camadas': 'hamburguer', 'documentario-25d': 'templo', 'cartoon-articulado': 'atraso', 'animacao-classica': 'raposa' } as Record<string, NomeHistoria>)[p.estilo];
