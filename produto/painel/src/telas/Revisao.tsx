// Aprovação do revisor na tela do vídeo: sem ela, o vídeo aparece como em trabalho, nunca como pronto.
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useVideo } from '../video';
import { Situacao, TextoCopiado } from '../comum/pecas';
import { num, plural } from '../comum/util';
import type { Defeito, PastaVideo } from '../tipos';

const nomeDaCena = (p: PastaVideo, id: string) => { const i = p.video?.cenas.findIndex((c) => c.id === id) ?? -1; return i < 0 ? 'Vídeo' : `Cena ${i + 1}`; };
export function Defeitos({ p, lista }: { p: PastaVideo; lista: Defeito[] }) { return <ul className="defeitos">{lista.map((d, i) => <li key={i}><b>{nomeDaCena(p, d.cena)}, {num(d.t)} s</b><span>{d.visto}</span></li>)}</ul>; }
const graves = (p: PastaVideo) => p.entrega?.defeitos.filter((d) => d.gravidade === 'reprova') ?? [];

/** Primeira versão ainda sem aprovação: mostra em que pé está, no lugar do estúdio. Depois da primeira aprovação, só avisa. */
export function PortaDaRevisao({ children }: { children: ReactNode }) {
  const p = useVideo((v) => v.pasta)!, id = useVideo((v) => v.id)!, [entrar, setEntrar] = useState(false), [pedido, setPedido] = useState(false), [lista, setLista] = useState(false), e = p.entrega;
  if (!e) return children;
  const n = graves(p), copiar = pedido && <TextoCopiado texto={`/estudio continuar\nVídeo: ${id}`} passo="Cole na conversa do Claude Code. Ele continua da revisão." aoFechar={() => setPedido(false)} />;
  if (e.estado === 'aprovado' || (e.estado === 'mudou' && e.jaAprovado) || entrar || (e.estado === 'reprovado' && e.jaAprovado)) {
    const falta = e.estado !== 'aprovado';
    return <>{(falta || e.separado === false) && <div className="faixa-andamento" role="status"><Situacao s="pendente">{falta ? 'Ainda não aprovado' : 'Aprovado sem revisor separado'}</Situacao><span>{falta ? e.estado === 'reprovado' ? `A revisão encontrou ${plural(n.length, 'defeito', 'defeitos')}. O Claude precisa corrigir.` : 'O Claude mudou o vídeo, e esta versão ainda não passou na revisão quadro a quadro.' : 'Quem fez o vídeo também o avaliou. Olhe mãos, rosto e movimento com atenção.'}</span>{falta && <button className="bm-botao" onClick={() => setPedido(true)}>Pedir a revisão</button>}</div>}{children}{copiar}</>;
  }
  if (e.estado === 'pendencias') return <>{!lista && <div className="faixa-andamento erro" role="status"><Situacao s="problema">Com defeitos</Situacao><span>Depois de {e.rodadas} tentativas, {n.length === 1 ? 'sobrou 1 defeito' : `sobraram ${n.length} defeitos`} que o Claude não conseguiu corrigir.</span><button className="bm-botao" onClick={() => setLista(true)}>Ver quais</button></div>}
    {lista && <div className="faixa-aviso"><div className="bm-aviso coluna"><Defeitos p={p} lista={n} /><p>Aprove assim, ou escreva em Mudanças o que você prefere no lugar.</p><button className="bm-botao" onClick={() => setLista(false)}>Fechar</button></div></div>}{children}</>;
  return <main className="pagina estreita porta-revisao"><h1>{e.estado === 'reprovado' ? 'O vídeo voltou para correção' : 'O vídeo está em revisão'}</h1>
    <p>Um revisor separado olha o vídeo inteiro em quadros seguidos, com mãos, rosto e movimento de perto. O vídeo aparece aqui quando ele aprovar.</p>
    {e.estado === 'reprovado' && <section><h2>O que o Claude está corrigindo</h2><Defeitos p={p} lista={n} /><p className="bm-fraco">Tentativa {e.rodadas} de 4.</p></section>}
    <div className="bm-fila"><button className="bm-botao" onClick={() => setPedido(true)}>O Claude parou? Copiar “continuar”</button><button className="bm-botao limpo" onClick={() => setEntrar(true)}>Ver mesmo assim</button></div>{copiar}</main>;
}
