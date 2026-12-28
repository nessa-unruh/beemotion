import { useState } from 'react';
import { api } from '../api';
import { EscolhaEstilo } from '../estilo/EscolhaEstilo'; import { tecnicaDe } from '../estilo/pedido'; import type { Escolhido } from '../estilo/trocas';
import { baseDoDesenho, COMBINACOES, imagensDaReceita, mudaAlgo, nomeDoDesenho, opcoesValidas } from '../motor';
import { falhou, TextoCopiado } from '../comum/pecas'; import { textoAjustar } from '../comum/pedidos'; import { rascunho } from '../comum/util';
import type { Estilo } from '../tipos';
import { useVideo } from '../video';
import { mudarEstilo, useEstudio } from './estado';

/** Os mesmos três níveis da criação, no vídeo já montado. O que refaz imagem vira pedido para o Claude. */
export function EstiloDoVideo() {
  const { receita, id } = useEstudio(), p = useVideo((s) => s.pasta)!, mexer = useVideo((s) => s.mexer), [pedido, setPedido] = useState('');
  const e = receita.estilo, fotos = imagensDaReceita(receita).filter((a) => p.imagens.includes(a)), valor: Escolhido = { estilo: e.animacao as Estilo, desenho: e.desenho, opcoes: opcoesValidas(e.animacao, e.opcoes), opcoesDesenho: { ...p.pedido?.opcoesDesenho, ponto: e.ponto } };
  const trocar = async (n: Escolhido, refazer: boolean) => {
    mudarEstilo({ ...n, ponto: n.opcoesDesenho.ponto }, refazer ? baseDoDesenho(n.desenho) : undefined); if (!refazer) return;
    const motivo = `mudar para ${nomeDoDesenho(n.desenho)}. Técnica: ${tecnicaDe(n.desenho, n.opcoesDesenho)}. Atualizar também o texto da imagem em imagens.json`, lista = fotos.map((a) => ({ cena: a.replace(/^imagens\/|\.\w+$/g, ''), motivo }));
    rascunho.gravar(`refazer.${id}`, Object.fromEntries(lista.map((x) => [x.cena, x.motivo]))); setPedido(textoAjustar(id, receita.cenas, { versao: 1, notas: [], livre: '' }, lista));
    if (p.pedido) { const novo = { ...p.pedido, estilo: n.estilo, desenho: n.desenho, opcoes: n.opcoes, opcoesDesenho: n.opcoesDesenho }; try { await api.gravar(id, 'pedido.json', novo); mexer({ pedido: novo }); } catch (x) { falhou('O desenho novo não foi gravado no pedido')(x); } }
  };
  return <><EscolhaEstilo compacta so={e.combinacao ? COMBINACOES.find((c) => c.id === e.combinacao!.tipo)!.estilos : undefined} valor={valor} situacao={{ criando: false, base: e.base, prontas: fotos.length, muda: (o, v) => mudaAlgo(receita, { opcoes: { [o]: v } }) }} aoTrocar={trocar} />
    {pedido && <TextoCopiado texto={pedido} passo="Cole na conversa do Claude Code. As imagens novas entram no vídeo assim que ficarem prontas." aoFechar={() => setPedido('')} />}</>;
}
