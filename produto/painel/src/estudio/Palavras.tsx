import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import type { Palavra } from '../tipos';
import { Dialogo } from '../comum/pecas';
import { cenaAtual, mudar, novoGesto } from './estado';

/** Acerta o instante de cada palavra: tocando e batendo na barra de espaço, ou pelos números. */
export function TempoDasPalavras({ aoFechar }: { aoFechar: () => void }) {
  const [c] = useState(cenaAtual), id = useVideo((s) => s.id)!, versao = useVideo((s) => s.versao), voz = c.voz!, [ps, setPs] = useState<Palavra[]>(() => structuredClone(voz.palavras)), [vez, setVez] = useState<number | null>(null), [agora, setAgora] = useState(-1), som = useRef<HTMLAudioElement>(null), vezRef = useRef<number | null>(null);
  useEffect(() => { vezRef.current = vez; }, [vez]);
  useEffect(() => { let q = 0; const f = () => { const t = som.current?.currentTime ?? 0; setAgora(ps.findLastIndex((p) => t >= p.de)); q = requestAnimationFrame(f); }; q = requestAnimationFrame(f); return () => cancelAnimationFrame(q); }, [ps]);
  const marcar = () => { const i = vezRef.current, t = +som.current!.currentTime.toFixed(2); if (i === null || i >= ps.length) return; setPs((l) => l.map((p, k) => (k === i ? { ...p, de: t, ate: Math.max(p.ate, t + 0.05) } : k === i - 1 ? { ...p, ate: Math.max(p.de + 0.03, t) } : p))); const n = i + 1; vezRef.current = n >= ps.length ? null : n; setVez(vezRef.current); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === ' ' && vezRef.current !== null) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) marcar(); } }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true); }, [ps.length]);
  const comecar = () => { const s = som.current!; s.currentTime = 0; setVez(0); s.play(); (document.activeElement as HTMLElement)?.blur(); };
  const por = (i: number, v: number) => setPs((l) => l.map((p, k) => (k === i ? { ...p, de: Math.max(0, Math.min(voz.duracao, v)), ate: Math.max(p.ate, v + 0.05) } : k === i - 1 ? { ...p, ate: Math.max(p.de + 0.03, Math.min(p.ate, v)) } : p)));
  const fora = ps.some((p, i) => i > 0 && p.de < ps[i - 1].de);
  return <Dialogo titulo="Tempo das palavras" larga aoFechar={aoFechar}>
    <p>{vez === null ? 'Toque e aperte a barra de espaço no começo de cada palavra, ou corrija os segundos à mão.' : `Aperte espaço quando ouvir “${ps[vez].texto}”.`}</p>
    <audio ref={som} controls src={api.url(id, voz.arquivo, versao(voz.arquivo))} onEnded={() => setVez(null)} />
    <ol className="palavras">{ps.map((p, i) => <li key={i} className={`${i === agora ? 'agora' : ''} ${i === vez ? 'vez' : ''}`}><button type="button" className="bm-botao limpo" onClick={() => { som.current!.currentTime = p.de; som.current!.play(); }}>{p.texto}</button><input type="number" step={0.05} min={0} max={voz.duracao} value={p.de} aria-label={`Começo de ${p.texto}, em segundos`} onChange={(e) => por(i, +e.target.value)} /></li>)}</ol>
    {fora && <div className="bm-aviso erro"><span>Há palavra começando antes da anterior.</span></div>}
    <div className="bm-fila"><button className="bm-botao" onClick={vez === null ? comecar : marcar}>{vez === null ? 'Tocar e marcar' : 'Marcar palavra'}</button><button className="bm-botao acao" disabled={fora} onClick={() => { mudar({ [`cenas.${c.id}.voz.palavras`]: ps }, novoGesto('palavras')); aoFechar(); }}>Usar estes tempos</button><button className="bm-botao limpo" onClick={aoFechar}>Cancelar</button></div>
  </Dialogo>;
}
