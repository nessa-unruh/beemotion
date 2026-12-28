import { useEffect, useRef, useState } from 'react';
import { MousePointer2 } from 'lucide-react';
import { useVideo } from '../video';
import type { Andamento } from '../tipos';
import { dataCurta, rascunho } from './util';
import { Dialogo, Situacao } from './pecas';

const NOMES: Record<string, string> = { roteiro: 'Roteirista', imagens: 'Ilustração', voz: 'Voz', montagem: 'Montagem', video: 'Montagem', revisao: 'Revisão', referencia: 'Referências' };
export const nomeDaEtapa = (e: string) => NOMES[e] ?? 'Claude';
const achar = (alvo?: string, etapa?: string) => [alvo && `[data-alvo="${CSS.escape(alvo)}"]`, etapa && `[data-etapa="${CSS.escape(etapa)}"]`].map((s) => (s ? document.querySelector<HTMLElement>(s) : null)).find(Boolean) ?? null;

/** Cursor com nome, que anda até o elemento e acompanha a rolagem da página. */
function Cursor({ nome, fala, alvo, etapa, guia }: { nome: string; fala?: string; alvo?: string; etapa?: string; guia?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let q = 0, antes = ''; const seguir = () => { const el = achar(alvo, etapa), c = ref.current; if (c) { const r = el?.getBoundingClientRect(), ve = !!r && r.width > 0 && r.bottom > 0 && r.top < innerHeight; c.style.opacity = ve ? '1' : '0'; if (ve) { const x = Math.min(innerWidth - c.offsetWidth - 8, r.left + Math.min(r.width * 0.75, r.width - 12)), y = Math.min(innerHeight - c.offsetHeight - 8, r.top + Math.min(r.height * 0.6, 90)), p = `translate(${Math.round(Math.max(8, x))}px, ${Math.round(Math.max(8, y))}px)`; if (p !== antes) c.style.transform = antes = p; } } q = window.setTimeout(seguir, 120); };
    seguir(); return () => clearTimeout(q);
  }, [alvo, etapa]);
  return <div ref={ref} className={`cursor ${guia ? 'guia' : ''}`} aria-hidden="true"><MousePointer2 size={22} fill="currentColor" /><span><b>{nome}</b>{fala && <small>{fala}</small>}</span></div>;
}

/** Guarda cada passo que o Claude gravou, para o cursor e para rever depois. Nada aqui é simulado. */
const chave = (id: string) => `passos.${id}`;
export function usePassos() {
  const id = useVideo((s) => s.id), st = useVideo((s) => s.pasta?.status), [passos, setPassos] = useState<Andamento[]>([]);
  useEffect(() => { setPassos(id ? rascunho.ler<Andamento[]>(chave(id), []) : []); }, [id]);
  useEffect(() => { if (!id || !st) return; setPassos(() => { const l = rascunho.ler<Andamento[]>(chave(id), []), u = l.at(-1); if (u && u.em === st.em && u.seq === st.seq) return l; const n = [...l, st].slice(-200); rascunho.gravar(chave(id), n); return n; }); }, [id, st?.seq, st?.em]);
  return passos;
}
export const CursorDoClaude = ({ s }: { s: Andamento }) => <Cursor nome={nomeDaEtapa(s.etapa)} fala={s.rotulo} alvo={s.alvo} etapa={s.etapa} />;

export function Passos({ passos, aoFechar }: { passos: Andamento[]; aoFechar: () => void }) {
  const [vendo, setVendo] = useState<number | null>(null);
  useEffect(() => { if (vendo === null) return; achar(passos[vendo].alvo, passos[vendo].etapa)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = window.setTimeout(() => (vendo + 1 < passos.length ? setVendo(vendo + 1) : (setVendo(null), aoFechar())), 1300); return () => clearTimeout(i); }, [vendo]);
  if (vendo !== null) return <><CursorDoClaude s={passos[vendo]} /><button className="bm-botao parar-replay" onClick={() => { setVendo(null); aoFechar(); }}>Parar ({vendo + 1} de {passos.length})</button></>;
  return <Dialogo titulo="O que o Claude fez" larga aoFechar={aoFechar}><ol className="passos">{passos.map((p, i) => <li key={i}><Situacao s={p.estado === 'erro' ? 'problema' : p.estado === 'concluida' ? 'pronta' : 'andamento'}>{nomeDaEtapa(p.etapa)}</Situacao><span>{p.rotulo}</span><small className="bm-num">{dataCurta(p.em)}</small></li>)}</ol>
    <div className="bm-fila"><button className="bm-botao acao" onClick={() => setVendo(0)}>Rever na tela</button><button className="bm-botao limpo" onClick={aoFechar}>Fechar</button></div></Dialogo>;
}

export type PassoGuia = { alvo: string; texto: string };
/** Guia da tela: mostra um lugar por vez, sem bloquear o que a pessoa está fazendo. */
export function Guia({ nome, passos }: { nome: string; passos: PassoGuia[] }) {
  const [i, setI] = useState<number | null>(() => (rascunho.ler(`guia.${nome}`, false) ? null : 0)), fim = () => { setI(null); rascunho.gravar(`guia.${nome}`, true); };
  const ir = (n: number) => { if (n >= passos.length) return fim(); setI(n); achar(passos[n].alvo)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  if (i === null) return <button type="button" className="bm-botao limpo abrir-guia" onClick={() => ir(0)}>Guia desta tela</button>;
  return <><Cursor guia nome="Guia" alvo={passos[i].alvo} /><div className="caixa-guia" role="region" aria-label="Guia"><p aria-live="polite">{passos[i].texto}</p><div className="bm-fila"><small className="bm-num">{i + 1} de {passos.length}</small>{i > 0 && <button type="button" className="bm-botao limpo" onClick={() => ir(i - 1)}>Anterior</button>}<button type="button" className="bm-botao limpo" onClick={fim}>Fechar</button><button type="button" className="bm-botao acao" onClick={() => ir(i + 1)}>{i + 1 === passos.length ? 'Concluir' : 'Próximo'}</button></div></div></>;
}
