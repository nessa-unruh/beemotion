import { useEffect, useRef, useState } from 'react';
import { useVideo } from '../video';
import { nomesDoPedido } from '../estilo/pedido';
import { Amostra, TextoCopiado } from '../comum/pecas';
import { textoCriar, TIPOS } from '../comum/pedidos';
import { ir, paraVideo } from '../rota';

/** Primeiro passo do vídeo: o texto que a pessoa cola no Claude Code. Também é a espera pelo roteiro. */
export function TelaPedido() {
  const id = useVideo((s) => s.id)!, { pedido: p, roteiro, status } = useVideo((s) => s.pasta)!, [aberto, setAberto] = useState(false), escrevendo = status?.estado === 'em_andamento' && status.etapa === 'roteiro';
  const esperava = useRef(!roteiro); useEffect(() => { if (roteiro && esperava.current) ir(paraVideo(id, 'roteiro')); }, [roteiro]); // quem está esperando vê o roteiro assim que ele chega
  if (!p) return <main className="pagina estreita espera"><h1>Pedido</h1><p>Este vídeo não tem um pedido guardado na pasta.</p>{roteiro && <a className="bm-botao" href={paraVideo(id, 'roteiro')}>Ver o roteiro</a>}</main>;
  const n = nomesDoPedido(p), texto = textoCriar(p, n);
  return <main className="pagina tela-pedido">
    <div className="cabeca"><div><h1>{roteiro ? 'Pedido' : 'Esperando o roteiro'}</h1><p className="bm-fraco">{roteiro ? 'O Claude criou este vídeo a partir deste pedido.' : escrevendo ? 'O Claude está escrevendo. O roteiro aparece aqui sozinho.' : 'O Claude ainda não respondeu. Cole o pedido no Claude Code para ele escrever o roteiro.'}</p></div></div>
    <div className="pd-lados"><section><h2>O que você pediu</h2><p className="pd-tema">{p.tema || 'Roteiro próprio'}</p>
      <dl className="ficha">{([...(p.promovido ? [['Divulga', `${TIPOS[p.promovido.tipo]}: ${p.promovido.descricao}`]] : []), ['Animação', n.estilo], ['Desenho', n.desenho], ['Fontes', n.fontes], ['Duração', `${p.duracaoMedia} s`]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Paleta</dt><dd><Amostra p={p.paleta} /></dd></div></dl></section>
      <section><h2>O texto para o Claude Code</h2><textarea className="pedido-texto" readOnly value={texto} aria-label="Texto do pedido" onFocus={(e) => e.target.select()} /></section></div>
    <div className="bm-pedido"><span className="bm-fraco">{roteiro ? 'O roteiro já chegou.' : 'Abra o Claude Code na pasta do Beemotion e cole.'}</span>{roteiro ? <><button className="bm-botao" onClick={() => setAberto(true)}>Copiar pedido de novo</button><a className="bm-botao acao" href={paraVideo(id, 'roteiro')}>Ver o roteiro</a></> : <button className="bm-botao acao" disabled={escrevendo} onClick={() => setAberto(true)}>Copiar pedido</button>}</div>
    {aberto && <TextoCopiado texto={texto} passo="Cole na conversa do Claude Code, aberto na pasta do Beemotion." aoFechar={() => setAberto(false)} />}
  </main>;
}
