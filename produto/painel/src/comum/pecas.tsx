import { useEffect, useRef, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { api } from '../api';
import type { Paleta } from '../tipos';

/** Avisos curtos no canto. Erro fica até ser fechado. */
type Recado = { n: number; tipo: 'info' | 'erro' | 'sucesso'; texto: string };
export const useRecados = create<{ lista: Recado[]; por: (t: Recado['tipo'], x: string) => void; tirar: (n: number) => void }>((set) => ({
  lista: [],
  por: (tipo, texto) => { const n = Date.now() + Math.random(); set((s) => ({ lista: [...s.lista.filter((r) => r.texto !== texto).slice(-2), { n, tipo, texto }] })); if (tipo !== 'erro') setTimeout(() => set((s) => ({ lista: s.lista.filter((r) => r.n !== n) })), 5000); },
  tirar: (n) => set((s) => ({ lista: s.lista.filter((r) => r.n !== n) })),
}));
export const avisar = (t: Recado['tipo'], x: string) => useRecados.getState().por(t, x);
export const falhou = (oque: string) => (e: unknown) => avisar('erro', `${oque}: ${e instanceof Error ? e.message : String(e)}`);
export function Recados() {
  const { lista, tirar } = useRecados();
  return <div className="recados" role="status" aria-live="polite">{lista.map((r) => <div key={r.n} className={`bm-aviso ${r.tipo === 'info' ? '' : r.tipo}`}><span>{r.texto}</span><button className="bm-botao limpo" onClick={() => tirar(r.n)}>Fechar</button></div>)}</div>;
}

export function Dialogo({ titulo, aoFechar, travado, larga, children }: { titulo: string; aoFechar: () => void; travado?: boolean; larga?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} className={`bm-dialogo ${larga ? 'larga' : ''}`} aria-label={titulo} onCancel={(e) => { e.preventDefault(); if (!travado) aoFechar(); }}><h2 className="bm-titulo">{titulo}</h2>{children}</dialog>;
}

export async function copiar(texto: string) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {
    const t = document.createElement('textarea'); t.value = texto; (document.querySelector('dialog[open]') ?? document.body).append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
/** Mostra o texto copiado e o próximo passo. Se a cópia falhar, o texto continua à mão. */
export function TextoCopiado({ texto, passo, aoFechar, extra }: { texto: string; passo: string; aoFechar: () => void; extra?: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { copiar(texto).then(setOk); }, [texto]);
  return <Dialogo titulo={ok === false ? 'Copie o pedido' : 'Pedido copiado'} aoFechar={aoFechar}>
    <p>{ok === false ? 'O navegador bloqueou a cópia automática. Selecione o texto abaixo e copie.' : passo}</p>
    <textarea className="pedido-texto" readOnly value={texto} onFocus={(e) => e.target.select()} aria-label="Texto do pedido" />
    {api.simular && <p className="nota-exemplo">O Claude não roda neste link. Você pode ver um exemplo do que ele responde.</p>}
    <div className="bm-fila">{api.simular && <button className="bm-botao acao" onClick={() => { aoFechar(); api.simular!(texto); }}>Ver a resposta de exemplo</button>}<button className="bm-botao" onClick={() => copiar(texto).then((r) => { setOk(r); if (r) avisar('sucesso', 'Copiado de novo.'); })}>Copiar de novo</button>{extra}<button className="bm-botao limpo" onClick={aoFechar}>Fechar</button></div>
  </Dialogo>;
}

export function Escolha<T extends string | number>({ nome, valor, itens, mudar }: { nome: string; valor: T; itens: { v: T; r: string }[]; mudar: (v: T) => void }) {
  return <fieldset className="bm-segmentos" aria-label={nome}>{itens.map((i) => <label key={i.v}><input type="radio" name={nome} checked={i.v === valor} onChange={() => mudar(i.v)} />{i.r}</label>)}</fieldset>;
}
export function Amostra({ p }: { p: Paleta }) { return <span className="amostra" aria-hidden="true">{[p.papel, p.tinta, p.destaque].map((c, i) => <i key={i} style={{ background: c }} />)}</span>; }
export function Situacao({ s, children }: { s: 'pendente' | 'andamento' | 'pronta' | 'problema'; children: ReactNode }) { return <span className={`bm-situacao ${s}`}>{children}</span>; }

export function SoltarArquivo({ aceita, rotulo, aoReceber, children }: { aceita: string; rotulo: string; aoReceber: (f: File) => void; children?: ReactNode }) {
  const [sobre, setSobre] = useState(false), campo = useRef<HTMLInputElement>(null);
  return <div className={`bm-soltar ${sobre ? 'sobre' : ''}`} onDragOver={(e) => { e.preventDefault(); setSobre(true); }} onDragLeave={() => setSobre(false)}
    onDrop={(e) => { e.preventDefault(); setSobre(false); const f = e.dataTransfer.files[0]; if (f) aoReceber(f); }}>
    {children}<button type="button" className="bm-botao" onClick={() => campo.current!.click()}>{rotulo}</button>
    <input ref={campo} type="file" accept={aceita} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) aoReceber(f); e.target.value = ''; }} />
  </div>;
}
