import { useEffect, useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import { Situacao } from '../comum/pecas';
import { dataCurta } from '../comum/util';
import { CursorDoClaude, Passos, usePassos } from '../comum/Cursores';

/** Mostra só o que o Claude gravou em status.json. Sem evento novo por um minuto, para e diz que está esperando. */
export function Andamento() {
  const s = useVideo((v) => v.pasta?.status), chegou = useVideo((v) => v.chegou), [agora, setAgora] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setAgora(Date.now()), 5000); return () => clearInterval(i); }, []);
  const passos = usePassos(), [vendo, setVendo] = useState(false), rever = passos.length > 1 && <button className="bm-botao limpo ver-passos" onClick={() => setVendo(true)}>Ver o que foi feito</button>, janela = vendo && <Passos passos={passos} aoFechar={() => setVendo(false)} />;
  if (!s) return null;
  if (s.estado === 'concluida') return <>{rever && <div className="faixa-andamento quieta"><Situacao s="pronta">{api.simular ? 'Exemplo: Claude terminou' : 'Claude terminou'}</Situacao><span>{s.rotulo}</span>{rever}</div>}{janela}</>;
  const ultimo = Math.max(+new Date(s.em) || 0, 0) || chegou, parado = agora - ultimo > 60000;
  if (s.estado === 'em_andamento' && agora - ultimo > 12 * 3600e3) return null; // sobra de um trabalho antigo
  const erro = s.estado === 'erro';
  return <><div className={`faixa-andamento ${erro ? 'erro' : ''}`} role="status">
    <Situacao s={erro ? 'problema' : parado ? 'pendente' : 'andamento'}>{erro ? 'O Claude parou' : parado ? 'Aguardando atualização' : api.simular ? 'Exemplo: Claude trabalhando' : 'Claude trabalhando'}</Situacao>
    <span>{s.rotulo}</span>
    {!!s.total && <><progress className="bm-progresso" max={s.total} value={s.feito ?? 0} aria-label={s.rotulo} /><span className="bm-num">{s.feito ?? 0} de {s.total}</span></>}
    {parado && <span className="bm-fraco">Última notícia: {dataCurta(s.em)}</span>}{rever}
  </div>{!erro && !parado && !vendo && <CursorDoClaude s={s} />}{janela}</>;
}
