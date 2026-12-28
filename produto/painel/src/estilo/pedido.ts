// Nomes e técnica que entram no pedido copiado para o Claude.
import { desenhoDe, fontesDe, nomeDoDesenho, nomeDoEstilo, pedidoDaImagem } from '../motor';
import type { Pedido } from '../tipos';

export function nomesDoPedido(p: Pedido) {
  return { estilo: nomeDoEstilo(p.estilo), desenho: nomeDoDesenho(p.desenho), fontes: fontesDe(p.estilo).find((f) => f.v === p.fontes)?.r ?? p.fontes, tecnica: tecnicaDe(p.desenho, p.opcoesDesenho) };
}
/** Tratamento do motor parte sempre da foto colorida, por isso o pedido avisa para não aplicar o efeito na imagem. */
export const tecnicaDe = (desenho: string, ajustes: Record<string, string> = {}) => { const d = desenhoDe(desenho), t = pedidoDaImagem(desenho, ajustes); return d.motor && t ? `${t}. O efeito ${d.nome} é aplicado depois, pelo Beemotion` : t; };
