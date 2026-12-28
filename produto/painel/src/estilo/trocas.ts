// Regras da escolha em três níveis. Sem visual: a tela pode ser redesenhada sem mexer aqui.
import { desenhoDe, estiloDe, imagensARefazer, opcoesDoDesenho, padroesDoEstilo, TODOS_OS_ESTILOS, type Opcao } from '../motor';
import type { Estilo } from '../tipos';

export type Escolhido = { estilo: Estilo; desenho: string; opcoes: Record<string, string>; opcoesDesenho: Record<string, string> };
/** Situação do vídeo. `base` é o desenho em que as imagens prontas foram geradas. Na criação ainda não há imagem. */
export type Situacao = { criando: boolean; base: string; prontas: number; /** no vídeo montado, diz se o valor muda alguma coisa nele */ muda?: (opcao: string, valor: string) => boolean };
export type Pergunta = { titulo: string; texto: string; de?: string; para?: string; escolhas: { rotulo: string; novo: Escolhido; refaz: boolean }[] };

export const fichas = () => TODOS_OS_ESTILOS;
const comImagem = (e: Estilo) => estiloDe(e).desenhosRecomendados.find((d) => d !== 'texto-formas')!;
const padrao = (o: Opcao) => o.valores.find((v) => v.id === o.padrao)!;
export const mudadas = (v: Escolhido) => { const p = padroesDoEstilo(v.estilo); return opcoesVisiveis(v.estilo, true).map((o) => o.id).filter((k) => (v.opcoes[k] ?? p[k]) !== p[k]).length; };
export const refaz = (s: Situacao, d: string) => imagensARefazer(s.base, d, s.prontas);
/** Valores que funcionam neste vídeo: o que pede imagem não aparece em vídeo já montado sem imagem. */
export const valoresDe = (o: Opcao, s: Situacao, atual?: string) => o.valores.filter((x) => (!x.pedeImagem || s.criando || s.prontas > 0) && (!s.muda || x.id === atual || s.muda(o.id, x.id)));
/** Na criação ficam as escolhas da pessoa. Movimento, câmera e troca ficam com o Claude e se ajustam no editor. */
export const opcoesVisiveis = (e: string, criando: boolean) => estiloDe(e).opcoes.filter((o) => !criando || !o.noEditor);

const imagens = (n: number) => (n === 1 ? '1 imagem' : `${n} imagens`), prontas = (n: number) => (n === 1 ? 'a imagem pronta' : `as ${n} imagens prontas`);
function comDesenho(v: Escolhido, d: string): Escolhido {
  const opcoes = { ...v.opcoes };
  if (d === 'texto-formas') for (const o of estiloDe(v.estilo).opcoes) if (o.valores.find((x) => x.id === opcoes[o.id])?.pedeImagem) opcoes[o.id] = padrao(o).id;
  return { ...v, desenho: d, opcoes, opcoesDesenho: {} };
}
type Troca = { novo: Escolhido } | { pergunta: Pergunta };

export function trocaAnimacao(v: Escolhido, id: string, s: Situacao): Troca {
  const e = estiloDe(id), novo: Escolhido = { estilo: e.id as Estilo, desenho: e.desenhoPadrao, opcoes: padroesDoEstilo(id), opcoesDesenho: {} }, n = refaz(s, novo.desenho); if (!n) return { novo };
  return { pergunta: { titulo: `Trocar para ${e.nome}`, texto: `O movimento muda na hora. O desenho indicado é ${desenhoDe(novo.desenho).nome}, e usar esse desenho refaz ${prontas(n)}.`, de: v.desenho, para: novo.desenho, escolhas: [{ rotulo: `Trocar e refazer ${imagens(n)}`, novo, refaz: true }, { rotulo: `Trocar e manter ${desenhoDe(v.desenho).nome}`, novo: { ...novo, desenho: v.desenho, opcoesDesenho: v.opcoesDesenho }, refaz: false }] } };
}
export function trocaDesenho(v: Escolhido, d: string, s: Situacao): Troca {
  const novo = comDesenho(v, d), n = refaz(s, d); if (!n) return { novo };
  return { pergunta: { titulo: `Refazer ${imagens(n)}?`, texto: `Este vídeo já tem ${imagens(n)} em ${desenhoDe(s.base).nome}. Trocar para ${desenhoDe(d).nome} refaz ${prontas(n)} no seu ChatGPT. Movimento, texto e voz continuam iguais.`, de: v.desenho, para: d, escolhas: [{ rotulo: `Trocar e refazer ${imagens(n)}`, novo, refaz: true }] } };
}
export function trocaOpcao(v: Escolhido, o: Opcao, valor: string): { novo: Escolhido } {
  const opcoes = { ...v.opcoes, [o.id]: valor }, desenho = v.desenho === 'texto-formas' && o.valores.find((x) => x.id === valor)?.pedeImagem ? comImagem(v.estilo) : v.desenho; return { novo: { ...v, opcoes, desenho } };
}
export function trocaAjuste(v: Escolhido, o: Opcao, valor: string, s: Situacao): Troca {
  const novo = { ...v, opcoesDesenho: { ...v.opcoesDesenho, [o.id]: valor } }; if (o.efeito === 'imediato' || !s.prontas) return { novo };
  return { pergunta: { titulo: `Refazer ${imagens(s.prontas)}?`, texto: `Mudar “${o.rotulo}” para “${o.valores.find((x) => x.id === valor)!.nome}” refaz ${prontas(s.prontas)} no seu ChatGPT.`, escolhas: [{ rotulo: `Mudar e refazer ${imagens(s.prontas)}`, novo, refaz: true }] } };
}
export const voltarAoPadrao = (v: Escolhido): Escolhido => ({ ...v, opcoes: padroesDoEstilo(v.estilo) });
/** Escolhas que saíram do padrão, por extenso, para o pedido ao Claude e o resumo. */
export const porExtenso = (v: Pick<Escolhido, 'estilo' | 'desenho' | 'opcoes' | 'opcoesDesenho'>) => {
  const nome = (o: Opcao, id?: string) => `${o.rotulo}: ${(o.valores.find((x) => x.id === id) ?? padrao(o)).nome.toLowerCase()}`;
  return { opcoes: opcoesVisiveis(v.estilo, true).map((o) => nome(o, v.opcoes[o.id])).join('; '), desenho: opcoesDoDesenho(v.desenho).filter((o) => v.opcoesDesenho[o.id] && v.opcoesDesenho[o.id] !== o.padrao).map((o) => nome(o, v.opcoesDesenho[o.id])).join('; ') };
};
