import { useEffect, useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import { avisar, copiar, Situacao } from '../comum/pecas';
import { textoContinuar } from '../comum/pedidos';
import type { PastaVideo } from '../tipos';

const hora = (x?: string) => Date.parse(x ?? '') || 0;
/** Quanto o Claude pode demorar para dar sinal depois de receber a decisão, e para começar a esperar depois do roteiro. */
const SINAL = 120e3, COMECO = 45e3;

/** O que dizer sobre a espera. Nada, quando o Claude já seguiu ou o vídeo passou desta etapa. */
export function avisoDaEspera(p: PastaVideo, agora: number): null | { tipo: 'esperando' | 'recebido' | 'parou'; texto: string; salva?: boolean } {
  const r = p.roteiro, e = p.espera, st = p.status; if (!r || p.video) return null;
  const decisao = Math.max(p.aprovacao?.aprovado && p.aprovacao.versaoRoteiro === r.revisao ? hora(p.aprovacao.em) : 0, p.mudancas?.versaoRoteiro === r.revisao ? hora(p.mudancas.em) : 0);
  if (decisao) {
    if (hora(st?.em) > decisao) return null; // deu sinal depois do clique: a faixa de andamento assume
    const chegou = e?.estado === 'entregue' ? hora(e.em) : e?.estado === 'esperando' ? decisao : 0;
    if (chegou && agora - chegou < SINAL) return { tipo: 'recebido', texto: 'O Claude recebeu a sua resposta e está continuando.' };
    return { tipo: 'parou', salva: true, texto: chegou ? 'A sua resposta está salva, mas o Claude não deu sinal de que continuou.' : 'A sua resposta está salva, mas o Claude não estava esperando.' };
  }
  if (e?.estado === 'esperando') return { tipo: 'esperando', texto: 'O Claude está esperando a sua resposta. Aprove ou peça mudanças, e ele continua sozinho.' };
  const soube = (e?.estado === 'caiu' || e?.estado === 'venceu') && hora(e.em) > hora(st?.em); // parou depois do último andamento: avisa na hora
  if (!soube && st && agora - hora(st.em) < (st.estado === 'em_andamento' ? 10 * 60e3 : COMECO)) return null; // ainda escrevendo, ou prestes a esperar
  return { tipo: 'parou', texto: e?.estado === 'venceu' ? 'O Claude parou de esperar porque passou muito tempo. Aprove ou peça mudanças normalmente.' : e?.estado === 'caiu' ? 'O Claude parou de esperar: a conversa foi fechada ou interrompida. Aprove ou peça mudanças normalmente.' : 'O Claude não está esperando a sua resposta agora. Aprove ou peça mudanças normalmente.' };
}

export function Espera() {
  const id = useVideo((s) => s.id)!, p = useVideo((s) => s.pasta), [agora, setAgora] = useState(Date.now());
  useEffect(() => { setAgora(Date.now()); const i = setInterval(() => setAgora(Date.now()), 3000); return () => clearInterval(i); }, [p]);
  const a = p && !api.simular ? avisoDaEspera(p, agora) : null; if (!a) return null;
  const parou = a.tipo === 'parou';
  return <div className={`faixa-andamento espera-claude ${a.tipo}`} role="status">
    <Situacao s={parou ? 'problema' : a.tipo === 'recebido' ? 'andamento' : 'pendente'}>{parou ? 'O Claude parou' : a.tipo === 'recebido' ? 'Resposta recebida' : 'Claude esperando'}</Situacao>
    <span>{a.texto}{parou && <> {a.salva ? 'Para ele seguir' : 'Depois'}, escreva <b>continuar</b> no Claude Code.</>}</span>
    {parou && <button className="bm-botao" onClick={async () => { const ok = await copiar(textoContinuar(id)); avisar(ok ? 'sucesso' : 'erro', ok ? 'Copiado. Cole no Claude Code, aberto na pasta do Beemotion.' : 'O navegador bloqueou a cópia. Escreva continuar no Claude Code.'); }}>Copiar “continuar”</button>}
  </div>;
}
